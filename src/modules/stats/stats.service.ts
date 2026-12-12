/**
 * Statistiques du tableau de bord : indicateurs de la periode, volumes par jour,
 * etat des sessions. Pour un tenant, ou pour toute la plateforme (tenantId = null).
 */
import { countsByKey, sum } from "../../common/collections.js"
import { addUtcDays, ago, DAY_MS, startOfUtcDay, utcDays } from "../../common/dates.js"
import { queueCounts } from "../../infra/queue.js"
import { contactsRepository } from "../contacts/contacts.repository.js"
import { messagesRepository } from "../messages/messages.repository.js"
import { sendQueue } from "../messages/send.queue.js"
import { sessionsRepository } from "../sessions/sessions.repository.js"
import { tenantsService } from "../tenants/tenants.service.js"
import { usageService } from "../usage/usage.service.js"
import { deliveryQueue } from "../webhooks/webhook-delivery.js"
import { webhooksRepository } from "../webhooks/webhooks.repository.js"
import { sessionManager } from "../whatsapp/session-manager.js"

/** Serie complete (un point par jour, y compris les jours sans message). */
async function dailySeries(tenantId: string | null, since: Date, days: number) {
  const counts = new Map((await usageService.daily(tenantId, since, addUtcDays(since, days - 1))).map((d) => [d.date, d]))
  return utcDays(since, days).map((date) => ({
    date,
    outgoing: counts.get(date)?.messagesSent ?? 0,
    incoming: counts.get(date)?.messagesReceived ?? 0,
  }))
}

/** Taux de reussite en % (une decimale), null s'il n'y a rien a mesurer. */
const successRate = (sent: number, failed: number) => (sent + failed > 0 ? Math.round((sent / (sent + failed)) * 1000) / 10 : null)

export const statsService = {
  async compute(tenantId: string | null, days: number) {
    const since = addUtcDays(startOfUtcDay(), -(days - 1))
    const [total, byStatus, sessionsByStatus, contacts, failedDeliveries, avgMs, daily] = await Promise.all([
      messagesRepository.count(tenantId),
      messagesRepository.countByStatusSince(tenantId, since),
      sessionsRepository.countByStatus(tenantId),
      contactsRepository.count(tenantId),
      webhooksRepository.countFailedSince(ago(DAY_MS), tenantId),
      messagesRepository.averageProcessingMs(tenantId, since),
      dailySeries(tenantId, since, days),
    ])

    const messagesByStatus = countsByKey(byStatus, "status")
    const n = (status: string) => messagesByStatus[status] ?? 0
    const sent = n("sent") + n("delivered") + n("read")
    return {
      kpis: {
        sent,
        received: n("received"),
        delivered: n("delivered") + n("read"),
        read: n("read"),
        failed: n("failed"),
        pending: n("queued") + n("processing") + n("scheduled"),
        successRate: successRate(sent, n("failed")),
        avgProcessingMs: avgMs === null ? null : Math.round(avgMs),
        activeSessions: sessionsByStatus.connected ?? 0,
        failedWebhookDeliveries24h: failedDeliveries,
      },
      totals: {
        messages: total,
        contacts,
        sessions: sum(Object.values(sessionsByStatus)),
        failedWebhookDeliveries24h: failedDeliveries,
      },
      periodDays: days,
      messagesByStatus,
      sessionsByStatus,
      daily,
    }
  },

  /** Vue plateforme : statistiques globales + tenants, sessions en memoire, files d'attente. */
  async platform(days: number) {
    const [stats, tenants, send, webhooks] = await Promise.all([
      this.compute(null, days),
      tenantsService.countCustomers(),
      queueCounts(sendQueue),
      queueCounts(deliveryQueue),
    ])
    return { ...stats, tenants, runningSessions: sessionManager.connectedCount(), queues: { send, webhooks } }
  },
}
