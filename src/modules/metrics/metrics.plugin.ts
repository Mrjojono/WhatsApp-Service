/**
 * GET /metrics (format Prometheus), protege par "Authorization: Bearer <METRICS_TOKEN>"
 * (ou la cle admin si METRICS_TOKEN n'est pas defini). Mesure aussi chaque requete /api.
 */
import type { FastifyReply, FastifyRequest } from "fastify"
import fp from "fastify-plugin"
import { env } from "../../config/env.js"
import { safeEqual } from "../../common/crypto.js"
import { failure } from "../../common/http.js"
import { httpDuration, httpRequests, registry } from "./metrics.registry.js"

const bearer = (header = "") => (header.startsWith("Bearer ") ? header.slice(7) : "")

async function scrape(request: FastifyRequest, reply: FastifyReply) {
  const token = bearer(request.headers.authorization)
  if (!token || !safeEqual(token, env.METRICS_TOKEN ?? env.ADMIN_KEY)) {
    return reply.status(401).send(failure(request.id, "UNAUTHORIZED", "Jeton de metriques requis"))
  }
  reply.header("Content-Type", registry.contentType)
  return registry.metrics()
}

export const metricsPlugin = fp(
  async (app) => {
    app.addHook("onResponse", async (request, reply) => {
      if (!request.url.startsWith("/api/")) return
      const route = request.routeOptions.url ?? "unmatched"
      httpRequests.inc({ method: request.method, route, status: String(reply.statusCode) })
      httpDuration.observe({ method: request.method, route }, reply.elapsedTime / 1000)
    })
    app.get("/metrics", { schema: { hide: true } }, scrape)
  },
  { name: "metrics" },
)
