import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { z } from "zod"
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
        body: sendMessageBody,
      },
    },
    async (request, reply) => {
      const res = await messagesService.send(request.auth.tenantId, request.body)
      reply.status(res.duplicate ? 200 : 202)
      // messageId/status : compatibilite avec l'API v1 historique
      return { success: true, ...res, messageId: res.message.id, status: res.message.status }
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
      return { success: true, ...(await messagesService.broadcast(request.auth.tenantId, request.body)) }
    },
  )

  app.get(
    "/api/v1/messages",
    { schema: { tags, summary: "Historique des messages (filtres + pagination)", querystring: listMessagesQuery } },
    async (request) => messagesService.list(request.auth.tenantId, request.query),
  )

  app.get(
    "/api/v1/messages/scheduled",
    {
      schema: {
        tags,
        summary: "Messages programmes en attente",
        querystring: z.object({
          page: z.coerce.number().int().min(1).default(1),
          limit: z.coerce.number().int().min(1).max(200).default(50),
        }),
      },
    },
    async (request) =>
      messagesService.list(request.auth.tenantId, { ...request.query, status: "scheduled" }),
  )

  app.get(
    "/api/v1/messages/:id",
    { schema: { tags, summary: "Detail d'un message", params: idParams } },
    async (request) => ({ message: await messagesService.get(request.auth.tenantId, request.params.id) }),
  )

  app.post(
    "/api/v1/messages/:id/cancel",
    { schema: { tags, summary: "Annuler un message programme ou en file", params: idParams } },
    async (request) => ({ success: true, message: await messagesService.cancel(request.auth.tenantId, request.params.id) }),
  )

  app.delete(
    "/api/v1/messages/scheduled/:id",
    { schema: { tags, summary: "Annuler un message programme (deprecie : POST /messages/:id/cancel)", params: idParams } },
    async (request) => ({ success: true, message: await messagesService.cancel(request.auth.tenantId, request.params.id) }),
  )

  app.post(
    "/api/v1/messages/:id/retry",
    { schema: { tags, summary: "Relancer un message en echec", params: idParams } },
    async (request) => ({ success: true, message: await messagesService.retry(request.auth.tenantId, request.params.id) }),
  )

  app.get(
    "/api/v1/broadcasts/:id",
    { schema: { tags, summary: "Bilan d'une diffusion (compte par statut)", params: idParams } },
    async (request) => messagesService.broadcastSummary(request.auth.tenantId, request.params.id),
  )

  app.post(
    "/api/v1/broadcasts/:id/cancel",
    { schema: { tags, summary: "Annuler les envois restants d'une diffusion", params: idParams } },
    async (request) => ({ success: true, ...(await messagesService.cancelBroadcast(request.auth.tenantId, request.params.id)) }),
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
    async (request) => ({ conversations: await messagesService.conversations(request.auth.tenantId, request.query) }),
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
    async (request) => messagesService.thread(request.auth.tenantId, request.params.chatId, request.query),
  )
}

export default messageRoutes
