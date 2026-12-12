import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { conversationsController as c } from "./conversations.controller.js"
import { listConversationsSchema, threadSchema } from "./conversations.schemas.js"

const tags = ["conversations"]

const conversationRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get("/api/v1/conversations", { schema: { tags, summary: "Conversations (dernier message par correspondant)", ...listConversationsSchema } }, c.list)
  app.get(
    "/api/v1/conversations/:chatId/messages",
    { schema: { tags, summary: "Fil d'une conversation (du plus ancien au plus recent)", ...threadSchema } },
    c.thread,
  )
}

export default conversationRoutes
