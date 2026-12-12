import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { messagesController as c } from "./messages.controller.js"
import { broadcastSchema, listMessagesSchema, messageIdSchema, sendMessageSchema } from "./messages.schemas.js"

const tags = ["messages"]

const SEND_DESCRIPTION =
  "Reponse 202 : le message est accepte et mis en file (status queued), pas encore transmis a WhatsApp. " +
  "En-tete Idempotency-Key (ou champ idempotencyKey) : une requete rejouee renvoie le message existant (200, meta.duplicate)."

const messageRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/api/v1/messages",
    { schema: { tags, summary: "Envoyer un message (texte, media, localisation, boutons ; immediat ou programme)", description: SEND_DESCRIPTION, ...sendMessageSchema } },
    c.send,
  )
  app.get("/api/v1/messages", { schema: { tags, summary: "Historique des messages (filtres + pagination)", ...listMessagesSchema } }, c.list)
  app.get("/api/v1/messages/:id", { schema: { tags, summary: "Detail d'un message", ...messageIdSchema } }, c.get)
  app.post("/api/v1/messages/:id/cancel", { schema: { tags, summary: "Annuler un message programme ou en file", ...messageIdSchema } }, c.cancel)
  app.post("/api/v1/messages/:id/retry", { schema: { tags, summary: "Relancer un message en echec", ...messageIdSchema } }, c.retry)

  app.post(
    "/api/v1/messages/broadcast",
    { schema: { tags, summary: "Diffusion vers plusieurs destinataires (numeros, contacts, tags). Variables : {{name}}, {{phone}}", ...broadcastSchema } },
    c.broadcast,
  )
  app.get("/api/v1/broadcasts/:id", { schema: { tags, summary: "Bilan d'une diffusion (compte par statut)", ...messageIdSchema } }, c.broadcastSummary)
  app.post("/api/v1/broadcasts/:id/cancel", { schema: { tags, summary: "Annuler les envois restants d'une diffusion", ...messageIdSchema } }, c.cancelBroadcast)
}

export default messageRoutes
