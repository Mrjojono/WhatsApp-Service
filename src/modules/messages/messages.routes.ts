import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { z } from "zod"
import { paginated, withMeta } from "../../infra/http.js"
import { broadcastBody, listMessagesQuery, sendMessageBody } from "./messages.schemas.js"
import { messagesService } from "./messages.service.js"

const idParams = z.object({ id: z.string() })
const tags = ["messages"]

const messageRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/api/v1/messages",
    {
      schema: {
        tags,
        summary: "Envoyer un message (texte, media, localisation, boutons ; immediat ou programme)",
        description:
          "Reponse 202 : le message est accepte et mis en file (status queued), pas encore transmis a WhatsApp. " +
          "En-tete Idempotency-Key (ou champ idempotencyKey) : une requete rejouee renvoie le message existant (200, meta.duplicate).",
        body: sendMessageBody,
        headers: z.object({ "idempotency-key": z.string().min(1).max(128).optional() }).passthrough(),
      },
    },
    async (request, reply) => {
      const idempotencyKey = request.headers["idempotency-key"] ?? request.body.idempotencyKey
      const res = await messagesService.send(request.auth.tenantId, { ...request.body, idempotencyKey })
      reply.status(res.duplicate ? 200 : 202)
      return withMeta(res.message, { duplicate: res.duplicate })
    },
  )

  app.post(
    "/api/v1/messages/broadcast",
    {
      schema: {
        tags,
        summary: "Diffusion vers plusieurs destinataires (numeros, contacts, tags). Variables : {{name}}, {{phone}}",
        body: broadcastBody,
      },
    },
    async (request, reply) => {
      reply.status(202)
      return messagesService.broadcast(request.auth.tenantId, request.body)
    },
  )

  app.get(
    "/api/v1/messages",
    { schema: { tags, summary: "Historique des messages (filtres + pagination)", querystring: listMessagesQuery } },
    async (request) => {
      const res = await messagesService.list(request.auth.tenantId, request.query)
      return paginated(res.items, { page: request.query.page, limit: request.query.limit, total: res.total })
    },
  )

  app.get(
    "/api/v1/messages/:id",
    { schema: { tags, summary: "Detail d'un message", params: idParams } },
    async (request) => messagesService.get(request.auth.tenantId, request.params.id),
  )

  app.post(
    "/api/v1/messages/:id/cancel",
    { schema: { tags, summary: "Annuler un message programme ou en file", params: idParams } },
    async (request) => messagesService.cancel(request.auth.tenantId, request.params.id),
  )

  app.post(
    "/api/v1/messages/:id/retry",
    { schema: { tags, summary: "Relancer un message en echec", params: idParams } },
    async (request) => messagesService.retry(request.auth.tenantId, request.params.id),
  )

  app.get(
    "/api/v1/broadcasts/:id",
    { schema: { tags, summary: "Bilan d'une diffusion (compte par statut)", params: idParams } },
    async (request) => messagesService.broadcastSummary(request.auth.tenantId, request.params.id),
  )

  app.post(
    "/api/v1/broadcasts/:id/cancel",
    { schema: { tags, summary: "Annuler les envois restants d'une diffusion", params: idParams } },
    async (request) => messagesService.cancelBroadcast(request.auth.tenantId, request.params.id),
  )

  app.get(
    "/api/v1/conversations",
    {
      schema: {
        tags: ["conversations"],
        summary: "Conversations (dernier message par correspondant)",
        querystring: z.object({
          q: z.string().max(100).optional(),
          limit: z.coerce.number().int().min(1).max(100).default(30),
          offset: z.coerce.number().int().min(0).default(0),
        }),
      },
    },
    async (request) => messagesService.conversations(request.auth.tenantId, request.query),
  )

  app.get(
    "/api/v1/conversations/:chatId/messages",
    {
      schema: {
        tags: ["conversations"],
        summary: "Fil d'une conversation (du plus ancien au plus recent)",
        params: z.object({ chatId: z.string() }),
        querystring: z.object({
          before: z.coerce.date().optional().describe("Charger les messages anterieurs a cette date"),
          limit: z.coerce.number().int().min(1).max(200).default(50),
        }),
      },
    },
    async (request) => {
      const res = await messagesService.thread(request.auth.tenantId, request.params.chatId, request.query)
      return withMeta(res.messages, { hasMore: res.hasMore })
    },
  )
}

export default messageRoutes
