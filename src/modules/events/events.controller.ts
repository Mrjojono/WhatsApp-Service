/**
 * Flux temps reel (Server-Sent Events) : evenements du tenant (sessions, messages).
 * Utilise par le dashboard et la commande CLI `wsvc tail`.
 */
import type { FastifyReply } from "fastify"
import type { Req } from "../../common/http.js"
import { splitList } from "../../common/schemas.js"
import { bus, type DomainEvent } from "../../infra/events.js"
import type { eventsSchema } from "./events.schemas.js"

const HEARTBEAT_MS = 25_000

const frame = (evt: DomainEvent) => `id: ${evt.id}\nevent: ${evt.type}\ndata: ${JSON.stringify(evt)}\n\n`

export const eventsController = {
  stream(request: Req<typeof eventsSchema>, reply: FastifyReply) {
    const types = new Set(splitList(request.query.events))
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
      if (evt.tenantId === tenantId && (types.size === 0 || types.has(evt.type))) res.write(frame(evt))
    })
    const heartbeat = setInterval(() => res.write(": ping\n\n"), HEARTBEAT_MS)
    request.raw.on("close", () => {
      clearInterval(heartbeat)
      unsubscribe()
    })
  },
}
