import type { FastifyReply } from "fastify"
import { withMeta, type Req } from "../../common/http.js"
import { paginated } from "../../common/pagination.js"
import { broadcastsService } from "./broadcasts.service.js"
import type { broadcastSchema, listMessagesSchema, messageIdSchema, sendMessageSchema } from "./messages.schemas.js"
import { messagesService } from "./messages.service.js"

export const messagesController = {
  /** 202 : accepte et mis en file ; 200 + meta.duplicate : requete rejouee (idempotence). */
  async send(request: Req<typeof sendMessageSchema>, reply: FastifyReply) {
    const idempotencyKey = request.headers["idempotency-key"] ?? request.body.idempotencyKey
    const { message, duplicate } = await messagesService.send(request.auth.tenantId, { ...request.body, idempotencyKey })
    reply.status(duplicate ? 200 : 202)
    return withMeta(message, { duplicate })
  },

  async list(request: Req<typeof listMessagesSchema>) {
    const { page, limit } = request.query
    return paginated(await messagesService.list(request.auth.tenantId, request.query), { page, limit })
  },

  get: (request: Req<typeof messageIdSchema>) => messagesService.get(request.auth.tenantId, request.params.id),
  cancel: (request: Req<typeof messageIdSchema>) => messagesService.cancel(request.auth.tenantId, request.params.id),
  retry: (request: Req<typeof messageIdSchema>) => messagesService.retry(request.auth.tenantId, request.params.id),

  async broadcast(request: Req<typeof broadcastSchema>, reply: FastifyReply) {
    reply.status(202)
    return broadcastsService.create(request.auth.tenantId, request.body)
  },

  broadcastSummary: (request: Req<typeof messageIdSchema>) => broadcastsService.summary(request.auth.tenantId, request.params.id),
  cancelBroadcast: (request: Req<typeof messageIdSchema>) => broadcastsService.cancel(request.auth.tenantId, request.params.id),
}
