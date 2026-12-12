/**
 * Livraison fiable des webhooks : une livraison par webhook abonne, envoyee par
 * une file BullMQ (reessais exponentiels), chaque tentative est journalisee.
 * Un webhook en echec ne bloque ni les autres webhooks ni le traitement des messages.
 */
import { env } from "../../config/env.js"
import { errorMessage } from "../../common/errors.js"
import { bus, type DomainEvent } from "../../infra/events.js"
import { logger } from "../../infra/logger.js"
import { assertPublicUrl } from "../../infra/net.js"
import { asJson } from "../../infra/prisma.js"
import { createQueue, createWorker, isLastAttempt, removeJob } from "../../infra/queue.js"
import { buildPayload, deliveryHeaders, type WebhookEvent } from "./webhook-payload.js"
import { webhooksRepository } from "./webhooks.repository.js"

const log = logger.child({ module: "webhooks" })
const QUEUE = "webhook-deliveries"

export const deliveryQueue = createQueue<{ deliveryId: string }>(QUEUE, env.WEBHOOK_MAX_ATTEMPTS)

const enqueue = (deliveryId: string) => deliveryQueue.add("deliver", { deliveryId }, { jobId: deliveryId })

/** POST signe vers l'URL du webhook ; retourne le code HTTP ou l'erreur. */
async function post(url: string, headers: Record<string, string>, body: string) {
  try {
    const res = await fetch(await assertPublicUrl(url), {
      method: "POST",
      headers,
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(env.WEBHOOK_TIMEOUT_MS),
    })
    return { responseCode: res.status, error: res.ok ? null : `HTTP ${res.status} ${res.statusText}`.trim() }
  } catch (err) {
    return { responseCode: null, error: errorMessage(err) }
  }
}

export const webhookDelivery = {
  createDelivery(webhookId: string, evt: WebhookEvent) {
    return webhooksRepository.createDelivery({ webhookId, eventId: evt.id, event: evt.type, payload: asJson(buildPayload(evt)) })
  },

  /** Evenement du bus -> une livraison par webhook abonne. */
  async dispatch(evt: DomainEvent) {
    for (const { id } of await webhooksRepository.findSubscribers(evt.tenantId, evt.type)) {
      const delivery = await this.createDelivery(id, evt)
      await enqueue(delivery.id)
    }
  },

  /** Une tentative. Leve une erreur si elle echoue et qu'il reste des essais. */
  async deliver(deliveryId: string, opts: { final: boolean }) {
    const d = await webhooksRepository.findDeliveryWithWebhook(deliveryId)
    if (!d) return { success: false, error: "Livraison supprimee" }

    const body = JSON.stringify(d.payload)
    const started = Date.now()
    const { responseCode, error } = await post(d.webhook.url, deliveryHeaders(d, d.webhook.secret, body, Math.floor(started / 1000)), body)
    const durationMs = Date.now() - started
    const success = error === null

    await webhooksRepository.recordAttempt(d.id, {
      status: success ? "success" : opts.final ? "failed" : "pending",
      responseCode,
      lastError: error,
      durationMs,
    })
    if (!success && !opts.final) throw new Error(error)
    return { success, status: responseCode, error, durationMs }
  },

  /** Remet une livraison en file (rejeu manuel). */
  async redeliver(deliveryId: string) {
    await webhooksRepository.markPending(deliveryId)
    await removeJob(deliveryQueue, deliveryId)
    await enqueue(deliveryId)
  },
}

/** Abonne les webhooks au bus et demarre le worker de livraison. */
export function startWebhookDispatcher() {
  const unsubscribe = bus.subscribe((evt) => {
    webhookDelivery.dispatch(evt).catch((err) => log.error({ err: errorMessage(err), event: evt.type }, "Echec dispatch webhook"))
  })
  const worker = createWorker<{ deliveryId: string }>(QUEUE, (job) => webhookDelivery.deliver(job.data.deliveryId, { final: isLastAttempt(job) }), {
    concurrency: 10,
  })
  return {
    worker,
    async close() {
      unsubscribe()
      await worker.close()
    },
  }
}
