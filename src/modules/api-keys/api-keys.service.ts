import bcrypt from "bcryptjs"
import { notFound } from "../../infra/errors.js"
import { randomToken, sha256 } from "../../infra/crypto.js"
import { prisma } from "../../infra/prisma.js"

const PREFIX_DISPLAY_LEN = 14
const LEGACY_PREFIX_LEN = 8

export interface ApiKeyMatch {
  id: string
  tenantId: string
  tenantStatus: string
  expiresAt: Date | null
  lastUsed: Date | null
}

export function serializeApiKey(k: {
  id: string
  label: string
  keyPrefix: string | null
  tenantId: string
  active: boolean
  lastUsed: Date | null
  expiresAt: Date | null
  createdAt: Date
  tenant?: { name: string }
}) {
  return {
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
  }
}

export const apiKeysService = {
  /** Cree une cle. La cle brute n'est retournee qu'une seule fois. */
  async create(tenantId: string, label = "Default", expiresAt?: Date | null) {
    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } })
    if (!tenant) throw notFound("Tenant")
    const rawKey = `sk_live_${randomToken(24)}`
    const key = await prisma.apiKey.create({
      data: {
        keyHash: sha256(rawKey),
        hashAlgo: "sha256",
        keyPrefix: rawKey.slice(0, PREFIX_DISPLAY_LEN),
        label,
        tenantId,
        expiresAt: expiresAt ?? null,
      },
    })
    return { apiKey: rawKey, key: serializeApiKey(key) }
  },

  /** Retrouve la cle correspondant a une valeur brute (O(1), pas de scan). */
  async verify(rawKey: string): Promise<ApiKeyMatch | null> {
    const select = { id: true, tenantId: true, expiresAt: true, lastUsed: true, tenant: { select: { status: true } } } as const

    const found = await prisma.apiKey.findFirst({
      where: { keyHash: sha256(rawKey), active: true },
      select,
    })
    if (found) return { ...found, tenantStatus: found.tenant.status }

    // Cles legacy (bcrypt) : uniquement les candidates ayant le meme prefixe
    const legacy = await prisma.apiKey.findMany({
      where: { hashAlgo: "bcrypt", active: true, keyPrefix: rawKey.slice(0, LEGACY_PREFIX_LEN) },
      select: { ...select, keyHash: true },
      take: 5,
    })
    for (const candidate of legacy) {
      if (await bcrypt.compare(rawKey, candidate.keyHash)) {
        return { ...candidate, tenantStatus: candidate.tenant.status }
      }
    }
    return null
  },

  async touch(id: string, lastUsed: Date | null) {
    // Evite une ecriture a chaque requete : au plus une fois par minute
    if (lastUsed && Date.now() - lastUsed.getTime() < 60_000) return
    await prisma.apiKey.update({ where: { id }, data: { lastUsed: new Date() } }).catch(() => undefined)
  },

  async list(tenantId?: string) {
    const keys = await prisma.apiKey.findMany({
      where: tenantId ? { tenantId } : {},
      include: { tenant: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    })
    return keys.map(serializeApiKey)
  },

  async update(id: string, data: { label?: string; active?: boolean; expiresAt?: Date | null }, tenantId?: string) {
    const key = await prisma.apiKey.findUnique({ where: { id } })
    if (!key || (tenantId && key.tenantId !== tenantId)) throw notFound("Cle API")
    const updated = await prisma.apiKey.update({ where: { id }, data })
    return serializeApiKey(updated)
  },

  async remove(id: string, tenantId?: string) {
    const key = await prisma.apiKey.findUnique({ where: { id } })
    if (!key || (tenantId && key.tenantId !== tenantId)) throw notFound("Cle API")
    await prisma.apiKey.delete({ where: { id } })
  },
}
