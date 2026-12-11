/**
 * Metriques Prometheus : GET /metrics
 * Protege par un jeton : en-tete "Authorization: Bearer <METRICS_TOKEN>" (ou la cle admin
 * si METRICS_TOKEN n'est pas defini). A scraper par Prometheus, a afficher dans Grafana.
 */
import fp from "fastify-plugin"
import client from "prom-client"
import { env } from "../../config/env.js"
import { safeEqual } from "../../infra/crypto.js"
import { bus } from "../../infra/events.js"
import { prisma } from "../../infra/prisma.js"
import { sendQueue } from "../messages/send.queue.js"
import { deliveryQueue } from "../webhooks/webhooks.service.js"
import { sessionManager } from "../whatsapp/session-manager.js"

export const registry = new client.Registry()
client.collectDefaultMetrics({ register: registry, prefix: "wsvc_" })

const httpRequests = new client.Counter({
  name: "wsvc_http_requests_total",
  help: "Requetes HTTP de l'API",
  labelNames: ["method", "route", "status"] as const,
  registers: [registry],
})
const httpDuration = new client.Histogram({
  name: "wsvc_http_request_duration_seconds",
  help: "Duree des requetes HTTP de l'API",
  labelNames: ["method", "route"] as const,
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5],
  registers: [registry],
})
const events = new client.Counter({
  name: "wsvc_events_total",
  help: "Evenements metier publies (messages, sessions)",
  labelNames: ["type"] as const,
  registers: [registry],
})

bus.subscribe((evt) => events.inc({ type: evt.type }))

new client.Gauge({
  name: "wsvc_sessions_connected",
  help: "Sessions WhatsApp connectees",
  registers: [registry],
  collect() {
    this.set(sessionManager.connectedCount())
  },
})

const queueGauge = new client.Gauge({
  name: "wsvc_queue_jobs",
  help: "Taches en file par etat",
  labelNames: ["queue", "state"] as const,
  registers: [registry],
  async collect() {
    for (const [name, queue] of [["send", sendQueue], ["webhooks", deliveryQueue]] as const) {
      const counts = await queue.getJobCounts("waiting", "active", "delayed", "failed").catch(() => ({}))
      for (const [state, n] of Object.entries(counts)) queueGauge.set({ queue: name, state }, n as number)
    }
  },
})

const failedDeliveries = new client.Gauge({
  name: "wsvc_webhook_deliveries_failed",
  help: "Livraisons de webhook en echec definitif (24 dernieres heures)",
  registers: [registry],
  async collect() {
    const n = await prisma.webhookDelivery
      .count({ where: { status: "failed", createdAt: { gte: new Date(Date.now() - 24 * 3600_000) } } })
      .catch(() => 0)
    failedDeliveries.set(n)
  },
})

/** Plugin global (fastify-plugin : le hook onResponse s'applique a toutes les routes). */
export const metricsPlugin = fp(async (app) => {
  app.addHook("onResponse", async (request, reply) => {
    if (!request.url.startsWith("/api/")) return
    const route = request.routeOptions.url ?? "unmatched"
    httpRequests.inc({ method: request.method, route, status: String(reply.statusCode) })
    httpDuration.observe({ method: request.method, route }, reply.elapsedTime / 1000)
  })

  app.get("/metrics", { schema: { hide: true } }, async (request, reply) => {
    const header = request.headers.authorization ?? ""
    const token = header.startsWith("Bearer ") ? header.slice(7) : ""
    const expected = env.METRICS_TOKEN ?? env.ADMIN_KEY
    if (!token || !safeEqual(token, expected)) {
      return reply.status(401).send({ success: false, error: { code: "UNAUTHORIZED", message: "Jeton de metriques requis", requestId: request.id } })
    }
    reply.header("Content-Type", registry.contentType)
    return registry.metrics()
  })
}, { name: "metrics" })
