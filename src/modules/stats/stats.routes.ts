import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { z } from "zod"
import { env } from "../../config/env.js"
import { prisma } from "../../infra/prisma.js"
import { sendQueue } from "../messages/send.queue.js"
import { deliveryQueue } from "../webhooks/webhooks.service.js"
import { requireAdmin, SYSTEM_TENANT_NAME } from "../auth/auth.plugin.js"
import { sessionManager } from "../whatsapp/session-manager.js"

/** Statistiques d'un tenant (ou globales si tenantId = null). */
export async function computeStats(tenantId: string | null, days: number) {
  const scope = tenantId ? { tenantId } : {}
  const since = new Date()
  since.setUTCHours(0, 0, 0, 0)
  since.setUTCDate(since.getUTCDate() - (days - 1))
  const dayAgo = new Date(Date.now() - 24 * 3600_000)

  const [total, byStatus, sessions, contacts, failedDeliveries, daily, timing] = await Promise.all([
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
    // Temps moyen entre acceptation et envoi (hors messages programmes)
    prisma.$queryRaw<Array<{ avg_ms: number | null }>>`
      SELECT AVG(EXTRACT(EPOCH FROM ("sentAt" - "createdAt")) * 1000)::float AS avg_ms
      FROM "Message"
      WHERE "createdAt" >= ${since} AND (${tenantId}::text IS NULL OR "tenantId" = ${tenantId})
        AND direction = 'outgoing' AND "sentAt" IS NOT NULL AND "scheduledAt" IS NULL`,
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
  const messagesByStatus: Record<string, number> = Object.fromEntries(byStatus.map((s) => [s.status, s._count._all]))
  const n = (k: string) => messagesByStatus[k] ?? 0
  const sent = n("sent") + n("delivered") + n("read")
  const failed = n("failed")
  return {
    kpis: {
      sent,
      received: n("received"),
      delivered: n("delivered") + n("read"),
      read: n("read"),
      failed,
      pending: n("queued") + n("processing") + n("scheduled"),
      successRate: sent + failed > 0 ? Math.round((sent / (sent + failed)) * 1000) / 10 : null,
      avgProcessingMs: timing[0]?.avg_ms != null ? Math.round(timing[0].avg_ms) : null,
      activeSessions: sessionsByStatus.connected ?? 0,
      failedWebhookDeliveries24h: failedDeliveries,
    },
    totals: {
      messages: total,
      contacts,
      sessions: sessions.reduce((n, s) => n + s._count._all, 0),
      failedWebhookDeliveries24h: failedDeliveries,
    },
    periodDays: days,
    messagesByStatus,
    sessionsByStatus,
    daily: series,
  }
}

const daysQuery = z.object({ days: z.coerce.number().int().min(1).max(90).default(14) })

/** Consommation d'un tenant sur une periode (par jour) + limites applicables. */
export async function computeUsage(tenantId: string, from: Date, to: Date) {
  const [rows, media, tenant, sessions] = await Promise.all([
    prisma.$queryRaw<Array<{ day: Date; outgoing: bigint; incoming: bigint; failed: bigint }>>`
      SELECT date_trunc('day', "createdAt") AS day,
        COUNT(*) FILTER (WHERE direction = 'outgoing' AND status IN ('sent','delivered','read')) AS outgoing,
        COUNT(*) FILTER (WHERE direction = 'incoming') AS incoming,
        COUNT(*) FILTER (WHERE status = 'failed') AS failed
      FROM "Message"
      WHERE "tenantId" = ${tenantId} AND "createdAt" >= ${from} AND "createdAt" < ${to}
      GROUP BY 1 ORDER BY 1`,
    prisma.media.aggregate({ where: { tenantId, createdAt: { gte: from, lt: to } }, _sum: { size: true }, _count: { _all: true } }),
    prisma.tenant.findUniqueOrThrow({ where: { id: tenantId }, select: { maxSessions: true } }),
    prisma.waSession.count({ where: { tenantId } }),
  ])
  const daily = rows.map((r) => ({
    date: new Date(r.day).toISOString().slice(0, 10),
    messagesSent: Number(r.outgoing),
    messagesReceived: Number(r.incoming),
    messagesFailed: Number(r.failed),
  }))
  const sum = (k: "messagesSent" | "messagesReceived" | "messagesFailed") => daily.reduce((n, d) => n + d[k], 0)
  return {
    period: { from: from.toISOString(), to: to.toISOString() },
    totals: {
      messagesSent: sum("messagesSent"),
      messagesReceived: sum("messagesReceived"),
      messagesFailed: sum("messagesFailed"),
      mediaFiles: media._count._all,
      mediaBytes: media._sum.size ?? 0,
    },
    limits: {
      sessions: { used: sessions, max: tenant.maxSessions ?? env.MAX_SESSIONS_PER_TENANT },
      requestsPerMinute: env.RATE_LIMIT_MAX,
      sendRatePerSecond: env.SEND_RATE_PER_SECOND,
      mediaMaxBytes: env.MEDIA_MAX_BYTES,
    },
    daily,
  }
}

const statsRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/api/v1/stats",
    { schema: { tags: ["stats"], summary: "Statistiques du tenant", querystring: daysQuery } },
    async (request) => computeStats(request.auth.tenantId, request.query.days),
  )

  app.get(
    "/api/v1/usage",
    {
      schema: {
        tags: ["stats"],
        summary: "Consommation du tenant (par jour) et limites",
        querystring: z.object({
          from: z.coerce.date().optional().describe("Debut (defaut : 1er du mois courant, UTC)"),
          to: z.coerce.date().optional().describe("Fin exclue (defaut : maintenant)"),
        }),
      },
    },
    async (request) => {
      const now = new Date()
      const from = request.query.from ?? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
      const to = request.query.to ?? now
      return computeUsage(request.auth.tenantId, from, to)
    },
  )

  app.get(
    "/api/admin/stats",
    { preHandler: requireAdmin, schema: { tags: ["admin"], summary: "Statistiques globales", querystring: daysQuery } },
    async (request) => {
      const [stats, tenants] = await Promise.all([computeStats(null, request.query.days), prisma.tenant.count({ where: { name: { not: SYSTEM_TENANT_NAME } } })])
      const [send, webhooks] = await Promise.all([
        sendQueue.getJobCounts("waiting", "active", "delayed", "failed"),
        deliveryQueue.getJobCounts("waiting", "active", "delayed", "failed"),
      ])
      return { ...stats, tenants, runningSessions: sessionManager.connectedCount(), queues: { send, webhooks } }
    },
  )
}

export default statsRoutes
