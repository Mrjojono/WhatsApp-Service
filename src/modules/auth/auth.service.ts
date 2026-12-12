/**
 * Authentification par cle API.
 *
 * - Cle admin (ADMIN_KEY) : acces a /api/admin/* et, pour /api/v1/*, agit au nom du
 *   tenant systeme ou du tenant indique par X-Tenant-Id.
 * - Cle de tenant : acces aux routes /api/v1/* de son propre tenant uniquement.
 */
import { env } from "../../config/env.js"
import { safeEqual } from "../../common/crypto.js"
import { AppError, forbidden, unauthorized } from "../../common/errors.js"
import { apiKeysService } from "../api-keys/api-keys.service.js"
import { tenantsService } from "../tenants/tenants.service.js"
import type { AuthContext } from "./auth.types.js"

export interface Credentials {
  apiKey?: string
  /** Admin uniquement : tenant au nom duquel agir */
  actingTenantId?: string
}

async function authenticateAdmin(actingTenantId?: string): Promise<AuthContext> {
  if (!actingTenantId) return { tenantId: await tenantsService.systemTenantId(), isAdmin: true, apiKeyId: null }
  if (!(await tenantsService.exists(actingTenantId))) throw new AppError(404, "NOT_FOUND", "Tenant (X-Tenant-Id) introuvable")
  return { tenantId: actingTenantId, isAdmin: true, apiKeyId: null }
}

export const authService = {
  async authenticate({ apiKey, actingTenantId }: Credentials): Promise<AuthContext> {
    if (!apiKey) throw unauthorized("En-tete X-API-Key requis")
    if (safeEqual(apiKey, env.ADMIN_KEY)) return authenticateAdmin(actingTenantId)

    const key = await apiKeysService.verify(apiKey)
    if (!key) throw unauthorized("Cle API invalide")
    if (key.expiresAt && key.expiresAt < new Date()) throw new AppError(401, "API_KEY_EXPIRED", "Cle API expiree")
    if (key.tenantStatus !== "active") throw forbidden("Compte suspendu", "TENANT_SUSPENDED")

    void apiKeysService.touch(key.id, key.lastUsed)
    return { tenantId: key.tenantId, isAdmin: false, apiKeyId: key.id }
  },
}
