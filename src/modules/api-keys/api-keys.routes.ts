import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { requireAdmin } from "../auth/auth.guards.js"
import { apiKeysController as c } from "./api-keys.controller.js"
import {
  adminCreateApiKeySchema,
  adminListApiKeysSchema,
  createApiKeySchema,
  deleteApiKeySchema,
  updateApiKeySchema,
} from "./api-keys.schemas.js"

const apiKeyRoutes: FastifyPluginAsyncZod = async (app) => {
  // ─── Cles du tenant (self-service) ────────────────────────────
  const tags = ["account"]
  app.get("/api/v1/api-keys", { schema: { tags, summary: "Cles API du tenant" } }, c.list)
  app.post("/api/v1/api-keys", { schema: { tags, summary: "Creer une cle API pour son tenant", ...createApiKeySchema } }, c.create)
  app.patch("/api/v1/api-keys/:id", { schema: { tags, summary: "Renommer / revoquer une cle", ...updateApiKeySchema } }, c.update)
  app.delete("/api/v1/api-keys/:id", { schema: { tags, summary: "Supprimer une cle", ...deleteApiKeySchema } }, c.remove)

  // ─── Administration ───────────────────────────────────────────
  const admin = { preHandler: requireAdmin }
  const adminTags = ["admin"]
  app.get("/api/admin/api-keys", { ...admin, schema: { tags: adminTags, summary: "Toutes les cles API", ...adminListApiKeysSchema } }, c.adminList)
  app.post("/api/admin/api-keys", { ...admin, schema: { tags: adminTags, summary: "Creer une cle pour un tenant", ...adminCreateApiKeySchema } }, c.adminCreate)
  app.patch("/api/admin/api-keys/:id", { ...admin, schema: { tags: adminTags, summary: "Modifier / revoquer une cle", ...updateApiKeySchema } }, c.adminUpdate)
  app.delete("/api/admin/api-keys/:id", { ...admin, schema: { tags: adminTags, summary: "Supprimer une cle", ...deleteApiKeySchema } }, c.adminRemove)
}

export default apiKeyRoutes
