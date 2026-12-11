import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { z } from "zod"
import { audit } from "../audit/audit.service.js"
import { requireAdmin } from "../auth/auth.plugin.js"
import { tenantsService } from "./tenants.service.js"

const tags = ["admin"]
const idParams = z.object({ id: z.string() })
const settings = {
  maxSessions: z.number().int().min(0).max(1000).nullable().optional().describe("null = limite globale"),
  storeIncomingMedia: z.boolean().optional(),
}

const tenantRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook("preHandler", requireAdmin)

  app.get("/api/admin/tenants", { schema: { tags, summary: "Lister les tenants" } }, async () => tenantsService.list())

  app.post(
    "/api/admin/tenants",
    { schema: { tags, summary: "Creer un tenant", body: z.object({ name: z.string().trim().min(1).max(100), ...settings }) } },
    async (request, reply) => {
      const tenant = await tenantsService.create(request.body)
      await audit(request, { action: "tenant.create", targetType: "tenant", targetId: tenant.id, tenantId: tenant.id, metadata: { name: tenant.name } })
      reply.status(201)
      return tenant
    },
  )

  app.get(
    "/api/admin/tenants/:id",
    { schema: { tags, summary: "Detail d'un tenant", params: idParams } },
    async (request) => tenantsService.get(request.params.id),
  )

  app.patch(
    "/api/admin/tenants/:id",
    {
      schema: {
        tags,
        summary: "Modifier / suspendre / reactiver un tenant",
        params: idParams,
        body: z.object({
          name: z.string().trim().min(1).max(100).optional(),
          status: z.enum(["active", "suspended"]).optional(),
          ...settings,
        }),
      },
    },
    async (request) => {
      const tenant = await tenantsService.update(request.params.id, request.body)
      const action = request.body.status === "suspended" ? "tenant.suspend" : request.body.status === "active" ? "tenant.activate" : "tenant.update"
      await audit(request, { action, targetType: "tenant", targetId: tenant.id, tenantId: tenant.id, metadata: { changes: request.body } })
      return tenant
    },
  )

  app.delete(
    "/api/admin/tenants/:id",
    { schema: { tags, summary: "Supprimer un tenant et toutes ses donnees", params: idParams } },
    async (request) => {
      const tenant = await tenantsService.get(request.params.id)
      await tenantsService.remove(request.params.id)
      await audit(request, { action: "tenant.delete", targetType: "tenant", targetId: request.params.id, tenantId: null, metadata: { name: tenant.name } })
      return { id: request.params.id, deleted: true }
    },
  )
}

export default tenantRoutes
