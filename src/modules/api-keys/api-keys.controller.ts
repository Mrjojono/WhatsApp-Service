/**
 * Cles API : self-service (/api/v1, limite au tenant de la cle) et administration
 * (/api/admin, tous tenants). Les deux partagent les memes operations.
 */
import type { FastifyReply, FastifyRequest } from "fastify"
import { badRequest } from "../../common/errors.js"
import { deleted, type Req } from "../../common/http.js"
import { audit } from "../audit/audit.context.js"
import type { adminCreateApiKeySchema, adminListApiKeysSchema, createApiKeySchema, deleteApiKeySchema, updateApiKeySchema } from "./api-keys.schemas.js"
import { apiKeysService } from "./api-keys.service.js"

const WARNING = "Stockez cette cle en lieu sur : elle ne sera plus jamais affichee."

/** Tenant auquel limiter l'operation : celui de la cle, ou aucun pour l'admin. */
const scopeOf = (request: FastifyRequest, admin: boolean) => (admin ? undefined : request.auth.tenantId)

async function create(request: FastifyRequest, reply: FastifyReply, tenantId: string, input: { label: string; expiresAt?: Date | null }) {
  const { apiKey, key } = await apiKeysService.create(tenantId, input.label, input.expiresAt)
  await audit(request, { action: "api_key.create", targetType: "api_key", targetId: key.id, tenantId, metadata: { label: key.label } })
  reply.status(201)
  return { ...key, secret: apiKey, warning: WARNING }
}

const update = (admin: boolean) => async (request: Req<typeof updateApiKeySchema>) => {
  const { id } = request.params
  if (!admin && id === request.auth.apiKeyId && request.body.active === false) {
    throw badRequest("Impossible de revoquer la cle utilisee pour cette requete")
  }
  const key = await apiKeysService.update(id, request.body, scopeOf(request, admin))
  const action = request.body.active === false ? "api_key.revoke" : "api_key.update"
  await audit(request, { action, targetType: "api_key", targetId: key.id, tenantId: key.tenantId, metadata: { changes: Object.keys(request.body) } })
  return key
}

const remove = (admin: boolean) => async (request: Req<typeof deleteApiKeySchema>) => {
  const { id } = request.params
  if (!admin && id === request.auth.apiKeyId) throw badRequest("Impossible de supprimer la cle utilisee pour cette requete")
  await apiKeysService.remove(id, scopeOf(request, admin))
  await audit(request, { action: "api_key.delete", targetType: "api_key", targetId: id, ...(admin ? { tenantId: null } : {}) })
  return deleted(id)
}

export const apiKeysController = {
  list: (request: FastifyRequest) => apiKeysService.list(request.auth.tenantId),
  create: (request: Req<typeof createApiKeySchema>, reply: FastifyReply) => create(request, reply, request.auth.tenantId, request.body),
  update: update(false),
  remove: remove(false),

  adminList: (request: Req<typeof adminListApiKeysSchema>) => apiKeysService.list(request.query.tenantId),
  adminCreate: (request: Req<typeof adminCreateApiKeySchema>, reply: FastifyReply) =>
    create(request, reply, request.body.tenantId, request.body),
  adminUpdate: update(true),
  adminRemove: remove(true),
}
