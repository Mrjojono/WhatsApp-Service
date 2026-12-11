import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { z } from "zod"
import { badRequest } from "../../infra/errors.js"
import { prisma } from "../../infra/prisma.js"
import { requireAdmin } from "../auth/auth.plugin.js"
import { apiKeysService } from "./api-keys.service.js"

const idParams = z.object({ id: z.string() })
const createFields = {
  label: z.string().trim().min(1).max(60).default("Default"),
  expiresAt: z.coerce.date().nullable().optional().describe("Date d'expiration (optionnelle)"),
}
const updateBody = z.object({
  label: z.string().trim().min(1).max(60).optional(),
  active: z.boolean().optional().describe("false = revoquer"),
  expiresAt: z.coerce.date().nullable().optional(),
})
const WARNING = "Stockez cette cle en lieu sur : elle ne sera plus jamais affichee."

const apiKeyRoutes: FastifyPluginAsyncZod = async (app) => {
  // ─── Compte courant ───────────────────────────────────────────
  app.get("/api/v1/me", { schema: { tags: ["account"], summary: "Identite de la cle utilisee" } }, async (request) => {
    const tenant = await prisma.tenant.findUniqueOrThrow({
      where: { id: request.auth.tenantId },
      select: { id: true, name: true, status: true, maxSessions: true, storeIncomingMedia: true, createdAt: true },
    })
    return { isAdmin: request.auth.isAdmin, apiKeyId: request.auth.apiKeyId, tenant }
  })

  // ─── Cles du tenant (self-service) ────────────────────────────
  app.get("/api/v1/api-keys", { schema: { tags: ["account"], summary: "Cles API du tenant" } }, async (request) => ({
    apiKeys: await apiKeysService.list(request.auth.tenantId),
  }))

  app.post(
    "/api/v1/api-keys",
    { schema: { tags: ["account"], summary: "Creer une cle API pour son tenant", body: z.object(createFields) } },
    async (request, reply) => {
      const res = await apiKeysService.create(request.auth.tenantId, request.body.label, request.body.expiresAt)
      reply.status(201)
      return { success: true, ...res, id: res.key.id, warning: WARNING }
    },
  )

  app.patch(
    "/api/v1/api-keys/:id",
    { schema: { tags: ["account"], summary: "Renommer / revoquer une cle", params: idParams, body: updateBody } },
    async (request) => {
      if (request.params.id === request.auth.apiKeyId && request.body.active === false) {
        throw badRequest("Impossible de revoquer la cle utilisee pour cette requete")
      }
      return { apiKey: await apiKeysService.update(request.params.id, request.body, request.auth.tenantId) }
    },
  )

  app.delete(
    "/api/v1/api-keys/:id",
    { schema: { tags: ["account"], summary: "Supprimer une cle", params: idParams } },
    async (request) => {
      if (request.params.id === request.auth.apiKeyId) throw badRequest("Impossible de supprimer la cle utilisee pour cette requete")
      await apiKeysService.remove(request.params.id, request.auth.tenantId)
      return { success: true }
    },
  )

  // ─── Administration ───────────────────────────────────────────
  app.get(
    "/api/admin/api-keys",
    {
      preHandler: requireAdmin,
      schema: { tags: ["admin"], summary: "Toutes les cles API", querystring: z.object({ tenantId: z.string().optional() }) },
    },
    async (request) => ({ apiKeys: await apiKeysService.list(request.query.tenantId) }),
  )

  app.post(
    "/api/admin/api-keys",
    {
      preHandler: requireAdmin,
      schema: { tags: ["admin"], summary: "Creer une cle pour un tenant", body: z.object({ tenantId: z.string(), ...createFields }) },
    },
    async (request, reply) => {
      const res = await apiKeysService.create(request.body.tenantId, request.body.label, request.body.expiresAt)
      reply.status(201)
      return { success: true, ...res, id: res.key.id, warning: WARNING }
    },
  )

  app.patch(
    "/api/admin/api-keys/:id",
    { preHandler: requireAdmin, schema: { tags: ["admin"], summary: "Modifier / revoquer une cle", params: idParams, body: updateBody } },
    async (request) => ({ apiKey: await apiKeysService.update(request.params.id, request.body) }),
  )

  app.delete(
    "/api/admin/api-keys/:id",
    { preHandler: requireAdmin, schema: { tags: ["admin"], summary: "Supprimer une cle", params: idParams } },
    async (request) => {
      await apiKeysService.remove(request.params.id)
      return { success: true }
    },
  )
}

export default apiKeyRoutes
