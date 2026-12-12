import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { healthController } from "./health.controller.js"

const healthRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get("/health", { schema: { hide: true } }, healthController.live)
  app.get("/ready", { schema: { hide: true } }, healthController.ready)
}

export default healthRoutes
