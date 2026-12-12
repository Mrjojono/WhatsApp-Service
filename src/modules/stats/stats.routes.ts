import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { requireAdmin } from "../auth/auth.guards.js"
import { statsController } from "./stats.controller.js"
import { statsSchema } from "./stats.schemas.js"

const statsRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get("/api/v1/stats", { schema: { tags: ["stats"], summary: "Statistiques du tenant", ...statsSchema } }, statsController.tenant)
  app.get(
    "/api/admin/stats",
    { preHandler: requireAdmin, schema: { tags: ["admin"], summary: "Statistiques globales", ...statsSchema } },
    statsController.platform,
  )
}

export default statsRoutes
