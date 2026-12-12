import type { FastifyRequest } from "fastify"
import { tenantsService } from "../tenants/tenants.service.js"

export const authController = {
  /** Identite de la cle utilisee. */
  async me(request: FastifyRequest) {
    const tenant = await tenantsService.profile(request.auth.tenantId)
    return { isAdmin: request.auth.isAdmin, apiKeyId: request.auth.apiKeyId, requestId: request.id, tenant }
  },
}
