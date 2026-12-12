/** Acces base des tenants. */
import { prisma } from "../../infra/prisma.js"
import { SYSTEM_TENANT_NAME } from "./tenants.constants.js"

const withCounts = { _count: { select: { apiKeys: true, sessions: true, messages: true, contacts: true, webhooks: true } } } as const

export interface TenantData {
  name?: string
  status?: string
  maxSessions?: number | null
  storeIncomingMedia?: boolean
}

export const tenantsRepository = {
  listWithCounts() {
    return prisma.tenant.findMany({ orderBy: { createdAt: "desc" }, include: withCounts })
  },

  findWithCounts(id: string) {
    return prisma.tenant.findUnique({ where: { id }, include: withCounts })
  },

  findById(id: string) {
    return prisma.tenant.findUnique({ where: { id } })
  },

  exists(id: string) {
    return prisma.tenant.findUnique({ where: { id }, select: { id: true } }).then(Boolean)
  },

  /** Profil expose par GET /me. */
  findProfile(id: string) {
    return prisma.tenant.findUnique({
      where: { id },
      select: { id: true, name: true, status: true, maxSessions: true, storeIncomingMedia: true, createdAt: true },
    })
  },

  /** Parametres utiles aux traitements (limites, medias entrants). */
  findSettings(id: string) {
    return prisma.tenant.findUnique({ where: { id }, select: { status: true, maxSessions: true, storeIncomingMedia: true } })
  },

  create(data: TenantData & { name: string }) {
    return prisma.tenant.create({ data })
  },

  update(id: string, data: TenantData) {
    return prisma.tenant.update({ where: { id }, data })
  },

  delete(id: string) {
    return prisma.tenant.delete({ where: { id } })
  },

  /** Cree le tenant s'il n'existe pas (tenant systeme). */
  upsertByName(name: string) {
    return prisma.tenant.upsert({ where: { name }, create: { name }, update: {} })
  },

  countCustomers() {
    return prisma.tenant.count({ where: { name: { not: SYSTEM_TENANT_NAME } } })
  },
}

export type TenantWithCounts = NonNullable<Awaited<ReturnType<typeof tenantsRepository.findWithCounts>>>
