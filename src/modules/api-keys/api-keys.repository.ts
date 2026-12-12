/** Acces base des cles API. */
import { prisma } from "../../infra/prisma.js"

const verifySelect = { id: true, tenantId: true, expiresAt: true, lastUsed: true, tenant: { select: { status: true } } } as const
const withTenantName = { tenant: { select: { name: true } } } as const

export interface ApiKeyData {
  label?: string
  active?: boolean
  expiresAt?: Date | null
}

export const apiKeysRepository = {
  create(data: { tenantId: string; keyHash: string; hashAlgo: string; keyPrefix: string; label: string; expiresAt: Date | null }) {
    return prisma.apiKey.create({ data })
  },

  findActiveByHash(keyHash: string) {
    return prisma.apiKey.findFirst({ where: { keyHash, active: true }, select: verifySelect })
  },

  /** Cles legacy (bcrypt) candidates : meme prefixe, jamais un scan complet. */
  findLegacyCandidates(keyPrefix: string) {
    return prisma.apiKey.findMany({
      where: { hashAlgo: "bcrypt", active: true, keyPrefix },
      select: { ...verifySelect, keyHash: true },
      take: 5,
    })
  },

  touch(id: string) {
    return prisma.apiKey.update({ where: { id }, data: { lastUsed: new Date() } })
  },

  list(tenantId?: string) {
    return prisma.apiKey.findMany({ where: tenantId ? { tenantId } : {}, include: withTenantName, orderBy: { createdAt: "desc" } })
  },

  /** Cle par id, limitee a un tenant si fourni. */
  findScoped(id: string, tenantId?: string) {
    return prisma.apiKey.findFirst({ where: { id, ...(tenantId ? { tenantId } : {}) }, select: { id: true } })
  },

  update(id: string, data: ApiKeyData) {
    return prisma.apiKey.update({ where: { id }, data, include: withTenantName })
  },

  delete(id: string) {
    return prisma.apiKey.delete({ where: { id } })
  },
}

export type ApiKeyRow = Awaited<ReturnType<typeof apiKeysRepository.update>>
