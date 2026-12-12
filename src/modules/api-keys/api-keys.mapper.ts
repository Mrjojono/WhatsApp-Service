import type { ApiKeyRow } from "./api-keys.repository.js"

type ApiKeyLike = Omit<ApiKeyRow, "tenant" | "keyHash" | "hashAlgo"> & { tenant?: { name: string } }

/** Cle exposee par l'API : jamais le hash. */
export const toApiKeyDto = (k: ApiKeyLike) => ({
  id: k.id,
  label: k.label,
  keyPrefix: k.keyPrefix,
  tenantId: k.tenantId,
  tenantName: k.tenant?.name,
  active: k.active,
  expired: !!k.expiresAt && k.expiresAt < new Date(),
  lastUsed: k.lastUsed,
  expiresAt: k.expiresAt,
  createdAt: k.createdAt,
})
