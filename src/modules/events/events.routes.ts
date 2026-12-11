/**
 * Flux temps reel (Server-Sent Events) : GET /api/v1/events
 * Diffuse les evenements du tenant (sessions, messages). Utilise par le dashboard
 * et la commande CLI `wsvc tail`. Authentification par X-API-Key (fetch + stream).
 */
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { z } from "zod"
import { bus } from "../../infra/events.js"

const eventsRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/api/v1/events",
    {
      schema: {
        tags: ["events"],
        summary: "Flux temps reel (text/event-stream)",
        querystring: z.object({ events: z.string().optional().describe("Filtre : liste separee par des virgules") }),
      },
    },
    async (request, reply) => {
      const filter = request.query.events?.split(",").map((s) => s.trim()).filter(Boolean)
      const { tenantId } = request.auth

      reply.hijack()
      const res = reply.raw
      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      })
      res.write(`event: ready\ndata: ${JSON.stringify({ tenantId })}\n\n`)

      const unsubscribe = bus.subscribe((evt) => {
        if (evt.tenantId !== tenantId) return
        if (filter?.length && !filter.includes(evt.type)) return
        res.write(`id: ${evt.id}\nevent: ${evt.type}\ndata: ${JSON.stringify(evt)}\n\n`)
      })
      const heartbeat = setInterval(() => res.write(": ping\n\n"), 25_000)

      request.raw.on("close", () => {
        clearInterval(heartbeat)
        unsubscribe()
      })
    },
  )
}

export default eventsRoutes
