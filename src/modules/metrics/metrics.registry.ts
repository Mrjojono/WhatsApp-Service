/** Metriques Prometheus exposees sur GET /metrics. */
import client from "prom-client"
import { ago, DAY_MS } from "../../common/dates.js"
import { bus } from "../../infra/events.js"
import { queueCounts } from "../../infra/queue.js"
import { sendQueue } from "../messages/send.queue.js"
import { deliveryQueue } from "../webhooks/webhook-delivery.js"
import { webhooksRepository } from "../webhooks/webhooks.repository.js"
import { sessionManager } from "../whatsapp/session-manager.js"

export const registry = new client.Registry()
client.collectDefaultMetrics({ register: registry, prefix: "wsvc_" })
const registers = [registry]

export const httpRequests = new client.Counter({
  name: "wsvc_http_requests_total",
  help: "Requetes HTTP de l'API",
  labelNames: ["method", "route", "status"] as const,
  registers,
})

export const httpDuration = new client.Histogram({
  name: "wsvc_http_request_duration_seconds",
  help: "Duree des requetes HTTP de l'API",
  labelNames: ["method", "route"] as const,
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5],
  registers,
})

const events = new client.Counter({ name: "wsvc_events_total", help: "Evenements metier publies", labelNames: ["type"] as const, registers })
bus.subscribe((evt) => events.inc({ type: evt.type }))

new client.Gauge({
  name: "wsvc_sessions_connected",
  help: "Sessions WhatsApp connectees",
  registers,
  collect() {
    this.set(sessionManager.connectedCount())
  },
})

new client.Gauge({
  name: "wsvc_queue_jobs",
  help: "Taches en file par etat",
  labelNames: ["queue", "state"] as const,
  registers,
  async collect() {
    for (const [name, queue] of [["send", sendQueue], ["webhooks", deliveryQueue]] as const) {
      for (const [state, n] of Object.entries(await queueCounts(queue))) this.set({ queue: name, state }, n)
    }
  },
})

new client.Gauge({
  name: "wsvc_webhook_deliveries_failed",
  help: "Livraisons de webhook en echec definitif (24 dernieres heures)",
  registers,
  async collect() {
    this.set(await webhooksRepository.countFailedSince(ago(DAY_MS)).catch(() => 0))
  },
})
