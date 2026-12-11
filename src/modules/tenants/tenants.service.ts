import { conflict, notFound } from "../../infra/errors.js"
import { Prisma, prisma } from "../../infra/prisma.js"
import { SYSTEM_TENANT_NAME } from "../auth/auth.plugin.js"
import { sessionsService } from "../sessions/sessions.service.js"

export interface TenantUpdate {
  name?: string
  status?: "active" | "suspended"
  maxSessions?: number | null
  storeIncomingMedia?: boolean
}

export const tenantsService = {
  async list() {
    const tenants = await prisma.tenant.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { apiKeys: true, sessions: true, messages: true, contacts: true, webhooks: true } } },
    })
    return tenants.map(({ _count, ...t }) => ({ ...t, isSystem: t.name === SYSTEM_TENANT_NAME, counts: _count }))
  },

  async get(id: string) {
    const t = await prisma.tenant.findUnique({
      where: { id },
      include: { _count: { select: { apiKeys: true, sessions: true, messages: true, contacts: true, webhooks: true } } },
    })
    if (!t) throw notFound("Tenant")
    const { _count, ...rest } = t
    return { ...rest, isSystem: t.name === SYSTEM_TENANT_NAME, counts: _count }
  },

  async create(input: { name: string; maxSessions?: number | null; storeIncomingMedia?: boolean }) {
    try {
      return await prisma.tenant.create({ data: { ...input, name: input.name.trim() } })
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        throw conflict(`Le tenant "${input.name}" existe deja`)
      }
      throw err
    }
  },

  async update(id: string, input: TenantUpdate) {
    const t = await prisma.tenant.findUnique({ where: { id } })
    if (!t) throw notFound("Tenant")
    if (t.name === SYSTEM_TENANT_NAME && (input.name || input.status === "suspended")) {
      throw conflict("Le tenant systeme ne peut pas etre renomme ni suspendu")
    }
    try {
      const updated = await prisma.tenant.update({ where: { id }, data: { ...input, name: input.name?.trim() } })
      // Suspension : les sessions sont arretees (relance manuelle apres reactivation)
      if (input.status === "suspended" && t.status !== "suspended") await sessionsService.stopAllForTenant(id)
      return updated
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        throw conflict(`Le nom "${input.name}" est deja utilise`)
      }
      throw err
    }
  },

  async remove(id: string) {
    const t = await prisma.tenant.findUnique({ where: { id } })
    if (!t) throw notFound("Tenant")
    if (t.name === SYSTEM_TENANT_NAME) throw conflict("Le tenant systeme ne peut pas etre supprime")
    const sessions = await prisma.waSession.findMany({ where: { tenantId: id }, select: { id: true } })
    for (const s of sessions) await sessionsService.remove(id, s.id)
    await prisma.tenant.delete({ where: { id } })
  },
}
