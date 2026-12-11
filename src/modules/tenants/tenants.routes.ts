import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { z } from "zod"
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

  app.get("/api/admin/tenants", { schema: { tags, summary: "Lister les tenants" } }, async () => ({
    tenants: await tenantsService.list(),
  }))

  app.post(
    "/api/admin/tenants",
    { schema: { tags, summary: "Creer un tenant", body: z.object({ name: z.string().trim().min(1).max(100), ...settings }) } },
    async (request, reply) => {
      reply.status(201)
      return { success: true, tenant: await tenantsService.create(request.body) }
    },
  )

  app.get(
    "/api/admin/tenants/:id",
    { schema: { tags, summary: "Detail d'un tenant", params: idParams } },
    async (request) => ({ tenant: await tenantsService.get(request.params.id) }),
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
    async (request) => ({ tenant: await tenantsService.update(request.params.id, request.body) }),
  )

  app.delete(
    "/api/admin/tenants/:id",
    { schema: { tags, summary: "Supprimer un tenant et toutes ses donnees", params: idParams } },
    async (request) => {
      await tenantsService.remove(request.params.id)
      return { success: true }
    },
  )
}

export default tenantRoutes
