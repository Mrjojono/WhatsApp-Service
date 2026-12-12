import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { authController } from "./auth.controller.js"

const authRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get("/api/v1/me", { schema: { tags: ["account"], summary: "Identite de la cle utilisee" } }, authController.me)
}

export default authRoutes
