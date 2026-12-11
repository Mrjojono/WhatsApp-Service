import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { z } from "zod"
import { prisma } from "../../infra/prisma.js"
import { requireAdmin, SYSTEM_TENANT_NAME } from "../auth/auth.plugin.js"
import { sessionManager } from "../whatsapp/session-manager.js"

/** Statistiques d'un tenant (ou globales si tenantId = null). */
export async function computeStats(tenantId: string | null, days: number) {
  const scope = tenantId ? { tenantId } : {}
  const since = new Date()
  since.setUTCHours(0, 0, 0, 0)
  since.setUTCDate(since.getUTCDate() - (days - 1))
  const dayAgo = new Date(Date.now() - 24 * 3600_000)

  const [total, byStatus, sessions, contacts, failedDeliveries, daily] = await Promise.all([
    prisma.message.count({ where: scope }),
    prisma.message.groupBy({ by: ["status"], where: { ...scope, createdAt: { gte: since } }, _count: { _all: true } }),
    prisma.waSession.groupBy({ by: ["status"], where: scope, _count: { _all: true } }),
    prisma.contact.count({ where: scope }),
    prisma.webhookDelivery.count({
      where: { status: "failed", createdAt: { gte: dayAgo }, ...(tenantId ? { webhook: { tenantId } } : {}) },
    }),
    prisma.$queryRaw<Array<{ day: Date; direction: string; count: bigint }>>`
      SELECT date_trunc('day', "createdAt") AS day, direction, COUNT(*) AS count
      FROM "Message"
      WHERE "createdAt" >= ${since} AND (${tenantId}::text IS NULL OR "tenantId" = ${tenantId})
        AND status NOT IN ('scheduled', 'cancelled')
      GROUP BY 1, 2 ORDER BY 1`,
  ])

  const series: Array<{ date: string; outgoing: number; incoming: number }> = []
  for (let i = 0; i < days; i++) {
    const d = new Date(since)
    d.setUTCDate(since.getUTCDate() + i)
    series.push({ date: d.toISOString().slice(0, 10), outgoing: 0, incoming: 0 })
  }
  for (const row of daily) {
    const point = series.find((s) => s.date === new Date(row.day).toISOString().slice(0, 10))
    if (point) point[row.direction === "incoming" ? "incoming" : "outgoing"] = Number(row.count)
  }

  const sessionsByStatus = Object.fromEntries(sessions.map((s) => [s.status, s._count._all]))
  return {
    messages: total, // compat v1
    activeSessions: sessionsByStatus.connected ?? 0, // compat v1
    totals: {
      messages: total,
      contacts,
      sessions: sessions.reduce((n, s) => n + s._count._all, 0),
      failedWebhookDeliveries24h: failedDeliveries,
    },
    periodDays: days,
    messagesByStatus: Object.fromEntries(byStatus.map((s) => [s.status, s._count._all])),
    sessionsByStatus,
    daily: series,
  }
}

const daysQuery = z.object({ days: z.coerce.number().int().min(1).max(90).default(14) })

const statsRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/api/v1/stats",
    { schema: { tags: ["stats"], summary: "Statistiques du tenant", querystring: daysQuery } },
    async (request) => computeStats(request.auth.tenantId, request.query.days),
  )

  app.get(
    "/api/admin/stats",
    { preHandler: requireAdmin, schema: { tags: ["admin"], summary: "Statistiques globales", querystring: daysQuery } },
    async (request) => {
      const [stats, tenants] = await Promise.all([computeStats(null, request.query.days), prisma.tenant.count({ where: { name: { not: SYSTEM_TENANT_NAME } } })])
      return { ...stats, tenants, runningSessions: sessionManager.connectedCount() }
    },
  )
}

export default statsRoutes
