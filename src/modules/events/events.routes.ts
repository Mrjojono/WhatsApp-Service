import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { eventsController } from "./events.controller.js"
import { eventsSchema } from "./events.schemas.js"

const eventsRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get("/api/v1/events", { schema: { tags: ["events"], summary: "Flux temps reel (text/event-stream)", ...eventsSchema } }, eventsController.stream)
}

export default eventsRoutes
