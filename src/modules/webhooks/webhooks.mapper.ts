import type { WebhookRow } from "./webhooks.repository.js"

export interface DeliveryCounts {
  success: number
  failed: number
  pending: number
}

/** Webhook expose par l'API ; le secret seulement a la creation / sur demande. */
export const toWebhookDto = (w: WebhookRow, opts: { withSecret?: boolean; last24h?: DeliveryCounts } = {}) => ({
  id: w.id,
  url: w.url,
  description: w.description,
  events: w.events,
  active: w.active,
  ...(opts.withSecret ? { secret: w.secret } : {}),
  ...(opts.last24h ? { last24h: opts.last24h } : {}),
  createdAt: w.createdAt,
  updatedAt: w.updatedAt,
})
