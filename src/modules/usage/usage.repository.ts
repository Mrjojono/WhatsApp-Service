/** Compteurs de consommation par tenant et par jour (UTC). */
import { prisma } from "../../infra/prisma.js"

export type UsageMetric = "messagesSent" | "messagesReceived" | "messagesFailed"


export const usageRepository = {
  /** +1 sur un compteur du jour (cree la ligne si besoin). */
  increment(tenantId: string, day: Date, metric: UsageMetric) {
    return prisma.usageDaily.upsert({
      where: { tenantId_day: { tenantId, day } },
      create: { tenantId, day, [metric]: 1 },
      update: { [metric]: { increment: 1 } },
    })
  },

  /**
   * Compteurs par jour, du jour `firstDay` au jour `lastDay` INCLUS (minuits UTC),
   * pour un tenant ou toute la plateforme (null).
   * Colonne de type DATE : une borne horodatee serait tronquee au jour.
   */
  async daily(tenantId: string | null, firstDay: Date, lastDay: Date) {
    const rows = await prisma.usageDaily.groupBy({
      by: ["day"],
      where: { ...(tenantId ? { tenantId } : {}), day: { gte: firstDay, lte: lastDay } },
      _sum: { messagesSent: true, messagesReceived: true, messagesFailed: true },
      orderBy: { day: "asc" },
    })
    return rows.map((r) => ({
      day: r.day,
      messagesSent: r._sum.messagesSent ?? 0,
      messagesReceived: r._sum.messagesReceived ?? 0,
      messagesFailed: r._sum.messagesFailed ?? 0,
    }))
  },
}
