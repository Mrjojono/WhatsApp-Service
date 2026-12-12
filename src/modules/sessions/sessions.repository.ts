/** Acces base des sessions WhatsApp et de leur historique d'etats. */
import { countsByKey } from "../../common/collections.js"
import { prisma } from "../../infra/prisma.js"

const withTenant = { tenant: { select: { name: true, status: true, maxSessions: true } } } as const

/** Champs d'etat modifies par le gestionnaire de connexions. */
export type SessionStateData = Partial<{
  status: string
  desiredState: "running" | "stopped"
  qrCode: string | null
  qrRaw: string | null
  pairingCode: string | null
  phoneNumber: string | null
  pushName: string | null
  lastDisconnectReason: string | null
  connectedAt: Date | null
}>

const scoped = (tenantId: string | null, id: string) => ({ id, ...(tenantId ? { tenantId } : {}) })

export const sessionsRepository = {
  list(tenantId: string | null) {
    return prisma.waSession.findMany({ where: tenantId ? { tenantId } : {}, include: withTenant, orderBy: { createdAt: "desc" } })
  },

  /** Session par id, limitee a un tenant si fourni (null = admin). */
  findScoped(tenantId: string | null, id: string) {
    return prisma.waSession.findFirst({ where: scoped(tenantId, id), include: withTenant })
  },

  findOwner(id: string) {
    return prisma.waSession.findUnique({ where: { id }, select: { tenantId: true } })
  },

  /** Identifiant si la session appartient au tenant. */
  findOwnedId(tenantId: string, id: string) {
    return prisma.waSession.findFirst({ where: { id, tenantId }, select: { id: true } })
  },

  /** Une session du tenant censee tourner (envois programmes). */
  findAnyRunning(tenantId: string) {
    return prisma.waSession.findFirst({ where: { tenantId, desiredState: "running" }, select: { id: true } })
  },

  findIdsByTenant(tenantId: string) {
    return prisma.waSession.findMany({ where: { tenantId }, select: { id: true } })
  },

  /** Sessions a relancer au demarrage. */
  findRestorable() {
    return prisma.waSession.findMany({ where: { desiredState: "running", tenant: { status: "active" } }, select: { id: true, tenantId: true } })
  },

  /** Nouvelle session, a l'arret tant qu'elle n'est pas demarree (non restauree au redemarrage). */
  create(data: { id: string; tenantId: string; name: string }) {
    return prisma.waSession.create({ data: { ...data, status: "created", desiredState: "stopped" } })
  },

  update(id: string, data: SessionStateData & { name?: string }) {
    return prisma.waSession.update({ where: { id }, data })
  },

  delete(id: string) {
    return prisma.waSession.delete({ where: { id } })
  },

  countByTenant(tenantId: string) {
    return prisma.waSession.count({ where: { tenantId } })
  },

  async countByStatus(tenantId: string | null) {
    const rows = await prisma.waSession.groupBy({ by: ["status"], where: tenantId ? { tenantId } : {}, _count: { _all: true } })
    return countsByKey(rows, "status")
  },

  // ─── Historique ────────────────────────────────────────────────

  createEvent(data: { sessionId: string; tenantId: string; status: string; reason: string | null }) {
    return prisma.sessionEvent.create({ data })
  },

  listEvents(sessionId: string, limit: number) {
    return prisma.sessionEvent.findMany({
      where: { sessionId },
      select: { id: true, status: true, reason: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: limit,
    })
  },
}

export type SessionRow = NonNullable<Awaited<ReturnType<typeof sessionsRepository.findScoped>>>
