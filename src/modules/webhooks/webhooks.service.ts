/** Gestion des webhooks : abonnements, secret, journal et rejeu des livraisons. */
import { unique } from "../../common/collections.js"
import { DAY_MS, ago } from "../../common/dates.js"
import { orNotFound } from "../../common/errors.js"
import { assertPublicUrl } from "../../infra/net.js"
import { webhookDelivery } from "./webhook-delivery.js"
import { newWebhookSecret, testEvent } from "./webhook-payload.js"
import { toWebhookDto, type DeliveryCounts } from "./webhooks.mapper.js"
import { webhooksRepository, type WebhookData } from "./webhooks.repository.js"

const load = (tenantId: string, id: string) => orNotFound(webhooksRepository.findOwned(tenantId, id), "Webhook")

/** Bilan des livraisons sur 24 h, par webhook. */
async function last24h(webhookIds: string[]) {
  const rows = await webhooksRepository.deliveryCounts(webhookIds, ago(DAY_MS))
  const count = (webhookId: string, status: string) => rows.find((r) => r.webhookId === webhookId && r.status === status)?._count._all ?? 0
  return (webhookId: string): DeliveryCounts => ({
    success: count(webhookId, "success"),
    failed: count(webhookId, "failed"),
    pending: count(webhookId, "pending"),
  })
}

export const webhooksService = {
  async list(tenantId: string) {
    const rows = await webhooksRepository.list(tenantId)
    const counts = await last24h(rows.map((w) => w.id))
    return rows.map((w) => toWebhookDto(w, { last24h: counts(w.id) }))
  },

  async get(tenantId: string, id: string) {
    return toWebhookDto(await load(tenantId, id), { withSecret: true })
  },

  async create(tenantId: string, input: { url: string; events: string[]; secret?: string; description?: string }) {
    await assertPublicUrl(input.url)
    const webhook = await webhooksRepository.create(tenantId, {
      ...input,
      events: unique(input.events),
      secret: input.secret ?? newWebhookSecret(),
    })
    return toWebhookDto(webhook, { withSecret: true })
  },

  async update(tenantId: string, id: string, input: WebhookData) {
    await load(tenantId, id)
    if (input.url) await assertPublicUrl(input.url)
    const webhook = await webhooksRepository.update(id, { ...input, events: input.events ? unique(input.events) : undefined })
    return toWebhookDto(webhook)
  },

  async rotateSecret(tenantId: string, id: string) {
    await load(tenantId, id)
    return toWebhookDto(await webhooksRepository.update(id, { secret: newWebhookSecret() }), { withSecret: true })
  },

  async remove(tenantId: string, id: string) {
    await load(tenantId, id)
    await webhooksRepository.delete(id)
  },

  async deliveries(tenantId: string, webhookId: string, opts: { status?: string; limit: number }) {
    await load(tenantId, webhookId)
    return webhooksRepository.listDeliveries(webhookId, opts)
  },

  /** Evenement de test, livre immediatement (resultat dans la reponse). */
  async test(tenantId: string, id: string) {
    const webhook = await load(tenantId, id)
    const delivery = await webhookDelivery.createDelivery(webhook.id, testEvent(tenantId, webhook.id))
    return webhookDelivery.deliver(delivery.id, { final: true })
  },

  async redeliver(tenantId: string, deliveryId: string) {
    await orNotFound(webhooksRepository.findDeliveryOwned(tenantId, deliveryId), "Livraison")
    await webhookDelivery.redeliver(deliveryId)
    return { id: deliveryId, status: "pending" }
  },
}
