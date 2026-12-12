import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { usageController } from "./usage.controller.js"
import { usageSchema } from "./usage.schemas.js"

const usageRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get("/api/v1/usage", { schema: { tags: ["stats"], summary: "Consommation du tenant (par jour) et limites", ...usageSchema } }, usageController.report)
}

export default usageRoutes
