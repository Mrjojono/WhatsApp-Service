import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { requireAdmin } from "../auth/auth.guards.js"
import { tenantsController } from "./tenants.controller.js"
import { createTenantSchema, deleteTenantSchema, getTenantSchema, updateTenantSchema } from "./tenants.schemas.js"

const tags = ["admin"]

const tenantRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook("preHandler", requireAdmin)

  app.get("/api/admin/tenants", { schema: { tags, summary: "Lister les tenants" } }, tenantsController.list)
  app.post("/api/admin/tenants", { schema: { tags, summary: "Creer un tenant", ...createTenantSchema } }, tenantsController.create)
  app.get("/api/admin/tenants/:id", { schema: { tags, summary: "Detail d'un tenant", ...getTenantSchema } }, tenantsController.get)
  app.patch(
    "/api/admin/tenants/:id",
    { schema: { tags, summary: "Modifier / suspendre / reactiver un tenant", ...updateTenantSchema } },
    tenantsController.update,
  )
  app.delete(
    "/api/admin/tenants/:id",
    { schema: { tags, summary: "Supprimer un tenant et toutes ses donnees", ...deleteTenantSchema } },
    tenantsController.remove,
  )
}

export default tenantRoutes
