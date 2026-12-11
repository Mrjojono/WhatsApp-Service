/**
 * Authentification par en-tete X-API-Key.
 *
 * - Cle admin (ADMIN_KEY) : acces a /api/admin/* et, pour les routes /api/v1/*,
 *   agit au nom du tenant systeme "__admin__" ou du tenant indique par X-Tenant-Id.
 * - Cle de tenant : acces aux routes /api/v1/* de son propre tenant uniquement.
 */
import type { FastifyReply, FastifyRequest } from "fastify"
import fp from "fastify-plugin"
import { env } from "../../config/env.js"
import { safeEqual } from "../../infra/crypto.js"
import { AppError, forbidden, unauthorized } from "../../infra/errors.js"
import { prisma } from "../../infra/prisma.js"
import { apiKeysService } from "../api-keys/api-keys.service.js"

export const SYSTEM_TENANT_NAME = "__admin__"

export interface AuthContext {
  tenantId: string
  isAdmin: boolean
  apiKeyId: string | null
}

declare module "fastify" {
  interface FastifyRequest {
    auth: AuthContext
  }
}

let systemTenantId: string | null = null

/** Cree (si besoin) le tenant systeme utilise par la cle admin. */
export async function ensureSystemTenant(): Promise<string> {
  if (systemTenantId) return systemTenantId
  const t = await prisma.tenant.upsert({
    where: { name: SYSTEM_TENANT_NAME },
    create: { name: SYSTEM_TENANT_NAME },
    update: {},
  })
  systemTenantId = t.id
  return t.id
}

async function authenticate(request: FastifyRequest): Promise<AuthContext> {
  const header = request.headers["x-api-key"]
  const key = Array.isArray(header) ? header[0] : header
  if (!key) throw unauthorized("En-tete X-API-Key requis")

  if (safeEqual(key, env.ADMIN_KEY)) {
    const target = request.headers["x-tenant-id"]
    const targetId = Array.isArray(target) ? target[0] : target
    if (targetId) {
      const tenant = await prisma.tenant.findUnique({ where: { id: targetId }, select: { id: true } })
      if (!tenant) throw new AppError(404, "NOT_FOUND", "Tenant (X-Tenant-Id) introuvable")
      return { tenantId: tenant.id, isAdmin: true, apiKeyId: null }
    }
    return { tenantId: await ensureSystemTenant(), isAdmin: true, apiKeyId: null }
  }

  const match = await apiKeysService.verify(key)
  if (!match) throw unauthorized("Cle API invalide")
  if (match.expiresAt && match.expiresAt < new Date()) throw new AppError(401, "API_KEY_EXPIRED", "Cle API expiree")
  if (match.tenantStatus !== "active") throw forbidden("Compte suspendu", "TENANT_SUSPENDED")

  void apiKeysService.touch(match.id, match.lastUsed)
  return { tenantId: match.tenantId, isAdmin: false, apiKeyId: match.id }
}

export default fp(
  async (app) => {
    app.decorateRequest("auth", null as unknown as AuthContext)
    app.addHook("onRequest", async (request: FastifyRequest) => {
      if (!request.url.startsWith("/api/")) return
      request.auth = await authenticate(request)
    })
  },
  { name: "auth" },
)

/** preHandler a placer sur les routes reservees a l'administrateur. */
export async function requireAdmin(request: FastifyRequest, _reply: FastifyReply) {
  if (!request.auth?.isAdmin) throw forbidden("Acces reserve a l'administrateur", "ADMIN_ONLY")
}
