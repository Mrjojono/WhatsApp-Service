/**
 * Consommation : compteurs journaliers alimentes par le traitement des messages,
 * rapport par periode avec les limites applicables au tenant.
 */
import { env } from "../../config/env.js"
import { sum } from "../../common/collections.js"
import { dayKey, startOfUtcDay, startOfUtcMonth } from "../../common/dates.js"
import { errorMessage, orNotFound } from "../../common/errors.js"
import { logger } from "../../infra/logger.js"
import { mediaRepository } from "../media/media.repository.js"
import { sessionsRepository } from "../sessions/sessions.repository.js"
import { tenantsRepository } from "../tenants/tenants.repository.js"
import { usageRepository, type UsageMetric } from "./usage.repository.js"

const log = logger.child({ module: "usage" })

const METRICS = { sent: "messagesSent", received: "messagesReceived", failed: "messagesFailed" } as const satisfies Record<string, UsageMetric>

export const usageService = {
  /** Comptabilise un evenement (un echec d'ecriture ne bloque jamais le traitement du message). */
  async record(tenantId: string, event: keyof typeof METRICS, at = new Date()) {
    await usageRepository
      .increment(tenantId, startOfUtcDay(at), METRICS[event])
      .catch((err) => log.error({ tenantId, event, err: errorMessage(err) }, "Echec comptage consommation"))
  },

  /** Compteurs par jour (jours de `from` a `to` inclus) : { date, messagesSent, messagesReceived, messagesFailed }. */
  async daily(tenantId: string | null, from: Date, to: Date) {
    return (await usageRepository.daily(tenantId, startOfUtcDay(from), startOfUtcDay(to))).map(({ day, ...counts }) => ({ date: dayKey(day), ...counts }))
  },

  /** Rapport de consommation : par defaut du 1er du mois (UTC) a maintenant. */
  async report(tenantId: string, from = startOfUtcMonth(), to = new Date()) {
    const [daily, media, tenant, sessions] = await Promise.all([
      this.daily(tenantId, from, to),
      mediaRepository.totalsForPeriod(tenantId, from, to),
      orNotFound(tenantsRepository.findSettings(tenantId), "Tenant"),
      sessionsRepository.countByTenant(tenantId),
    ])
    return {
      period: { from: from.toISOString(), to: to.toISOString() },
      totals: {
        messagesSent: sum(daily.map((d) => d.messagesSent)),
        messagesReceived: sum(daily.map((d) => d.messagesReceived)),
        messagesFailed: sum(daily.map((d) => d.messagesFailed)),
        mediaFiles: media.files,
        mediaBytes: media.bytes,
      },
      limits: {
        sessions: { used: sessions, max: tenant.maxSessions ?? env.MAX_SESSIONS_PER_TENANT },
        requestsPerMinute: env.RATE_LIMIT_MAX,
        sendRatePerSecond: env.SEND_RATE_PER_SECOND,
        mediaMaxBytes: env.MEDIA_MAX_BYTES,
      },
      daily,
    }
  },
}
