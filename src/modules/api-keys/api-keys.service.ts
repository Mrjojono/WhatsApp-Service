/**
 * Cles API : creees aleatoirement (sk_live_ + 192 bits), stockees en SHA-256,
 * affichees une seule fois. Les anciennes cles bcrypt restent verifiables.
 */
import bcrypt from "bcryptjs"
import { randomToken, sha256 } from "../../common/crypto.js"
import { notFound, orNotFound } from "../../common/errors.js"
import { MINUTE_MS } from "../../common/dates.js"
import { tenantsService } from "../tenants/tenants.service.js"
import { toApiKeyDto } from "./api-keys.mapper.js"
import { apiKeysRepository, type ApiKeyData } from "./api-keys.repository.js"

const PREFIX_DISPLAY_LEN = 14
const LEGACY_PREFIX_LEN = 8

export interface VerifiedKey {
  id: string
  tenantId: string
  tenantStatus: string
  expiresAt: Date | null
  lastUsed: Date | null
}

const flatten = ({ tenant, ...key }: { tenant: { status: string } } & Omit<VerifiedKey, "tenantStatus">): VerifiedKey => ({
  ...key,
  tenantStatus: tenant.status,
})

/** Verifie qu'une cle existe (et appartient au tenant si fourni). */
const assertKey = (id: string, tenantId?: string) => orNotFound(apiKeysRepository.findScoped(id, tenantId), "Cle API")

export const apiKeysService = {
  /** Cree une cle. Le secret n'est retourne qu'une seule fois. */
  async create(tenantId: string, label = "Default", expiresAt?: Date | null) {
    if (!(await tenantsService.exists(tenantId))) throw notFound("Tenant")
    const secret = `sk_live_${randomToken(24)}`
    const key = await apiKeysRepository.create({
      tenantId,
      keyHash: sha256(secret),
      hashAlgo: "sha256",
      keyPrefix: secret.slice(0, PREFIX_DISPLAY_LEN),
      label,
      expiresAt: expiresAt ?? null,
    })
    return { apiKey: secret, key: toApiKeyDto(key) }
  },

  /** Retrouve la cle correspondant a une valeur brute (O(1), pas de scan). */
  async verify(secret: string): Promise<VerifiedKey | null> {
    const found = await apiKeysRepository.findActiveByHash(sha256(secret))
    if (found) return flatten(found)

    for (const candidate of await apiKeysRepository.findLegacyCandidates(secret.slice(0, LEGACY_PREFIX_LEN))) {
      if (await bcrypt.compare(secret, candidate.keyHash)) return flatten(candidate)
    }
    return null
  },

  /** Date de derniere utilisation : au plus une ecriture par minute. */
  async touch(id: string, lastUsed: Date | null) {
    if (lastUsed && Date.now() - lastUsed.getTime() < MINUTE_MS) return
    await apiKeysRepository.touch(id).catch(() => undefined)
  },

  async list(tenantId?: string) {
    return (await apiKeysRepository.list(tenantId)).map(toApiKeyDto)
  },

  async update(id: string, data: ApiKeyData, tenantId?: string) {
    await assertKey(id, tenantId)
    return toApiKeyDto(await apiKeysRepository.update(id, data))
  },

  async remove(id: string, tenantId?: string) {
    await assertKey(id, tenantId)
    await apiKeysRepository.delete(id)
  },
}
