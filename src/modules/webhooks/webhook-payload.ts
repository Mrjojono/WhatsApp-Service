/**
 * Corps et signature des webhooks (fonctions pures).
 *
 * Corps : { id: "evt_...", type, createdAt, tenantId, data } (meme format que le flux SSE).
 * En-tetes :
 *   X-Webhook-Id         identifiant de l'evenement (identique a chaque tentative : deduplication)
 *   X-Webhook-Timestamp  secondes Unix au moment de l'envoi
 *   X-Webhook-Signature  "v1=" + HMAC_SHA256(secret, `${timestamp}.${corps brut}`)
 * Le recepteur recalcule la signature et refuse un timestamp trop ancien (ex. > 5 min) :
 * une requete interceptee ne peut donc pas etre rejouee plus tard.
 */
import { hmacSha256, randomToken } from "../../common/crypto.js"
import type { DomainEvent } from "../../infra/events.js"

export type WebhookEvent = Pick<DomainEvent, "id" | "type" | "createdAt" | "tenantId" | "data">

/** Evenement du bus, enrichi d'alias pratiques pour les messages recus. */
export function buildPayload(evt: WebhookEvent) {
  const data = { ...evt.data }
  if (evt.type === "message.received" || evt.type === "message.reaction") {
    const payload = (data.payload ?? {}) as Record<string, unknown>
    Object.assign(data, { messageId: data.id, from: data.chatId, text: data.body, selectedButtonId: payload.selectedButtonId ?? undefined })
  }
  return { id: evt.id, type: evt.type, createdAt: evt.createdAt, tenantId: evt.tenantId, data }
}

/** Signature v1 : HMAC-SHA256 de "timestamp.corps". */
export const sign = (secret: string, timestamp: number, body: string) => `v1=${hmacSha256(secret, `${timestamp}.${body}`)}`

/** En-tetes d'une tentative de livraison. */
export function deliveryHeaders(d: { id: string; eventId: string; event: string }, secret: string, body: string, timestamp: number) {
  return {
    "Content-Type": "application/json",
    "User-Agent": "WhatsApp-Service/2.0",
    "X-Webhook-Id": d.eventId,
    "X-Webhook-Delivery-Id": d.id,
    "X-Webhook-Event": d.event,
    "X-Webhook-Timestamp": String(timestamp),
    "X-Webhook-Signature": sign(secret, timestamp, body),
  }
}

/** Evenement de test (bouton "Tester"). */
export const testEvent = (tenantId: string, webhookId: string): WebhookEvent => ({
  id: `evt_test_${randomToken(8)}`,
  type: "webhook.test" as DomainEvent["type"],
  createdAt: new Date().toISOString(),
  tenantId,
  data: { message: "Ceci est un evenement de test", webhookId },
})

export const newWebhookSecret = () => `whsec_${randomToken(24)}`
