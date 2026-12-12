/** Acces base des messages. */
import { toSkipTake, type PageParams } from "../../common/pagination.js"
import { prisma, type Prisma } from "../../infra/prisma.js"
import { HIDDEN_STATUSES, PENDING_STATUSES } from "./message-status.js"

const withMedia = { media: true } as const

export interface MessageFilter {
  direction?: "incoming" | "outgoing"
  statuses?: string[]
  chatId?: string
  sessionId?: string
  broadcastId?: string
  type?: string
  q?: string
  since?: Date
  until?: Date
}

function whereOf(tenantId: string, f: MessageFilter): Prisma.MessageWhereInput {
  return {
    tenantId,
    ...(f.direction ? { direction: f.direction } : {}),
    ...(f.statuses?.length ? { status: { in: f.statuses } } : {}),
    ...(f.chatId ? { chatId: f.chatId } : {}),
    ...(f.sessionId ? { sessionId: f.sessionId } : {}),
    ...(f.broadcastId ? { broadcastId: f.broadcastId } : {}),
    ...(f.type ? { type: f.type } : {}),
    ...(f.q ? { body: { contains: f.q, mode: "insensitive" } } : {}),
    ...(f.since || f.until ? { createdAt: { gte: f.since, lte: f.until } } : {}),
  }
}

const scope = (tenantId: string | null) => (tenantId ? { tenantId } : {})
const visibleIn = (tenantId: string, chatId: string) => ({ tenantId, chatId, status: { notIn: HIDDEN_STATUSES } })

export const messagesRepository = {
  // ─── Lecture ───────────────────────────────────────────────────

  async findPage(tenantId: string, filter: MessageFilter, page: PageParams) {
    const where = whereOf(tenantId, filter)
    const scheduledOnly = filter.statuses?.length === 1 && filter.statuses[0] === "scheduled"
    const [items, total] = await Promise.all([
      prisma.message.findMany({
        where,
        include: withMedia,
        orderBy: scheduledOnly ? { scheduledAt: "asc" } : { createdAt: "desc" },
        ...toSkipTake(page),
      }),
      prisma.message.count({ where }),
    ])
    return { items, total }
  },

  findOwned(tenantId: string, id: string) {
    return prisma.message.findFirst({ where: { id, tenantId }, include: withMedia })
  },

  findById(id: string) {
    return prisma.message.findUnique({ where: { id }, include: withMedia })
  },

  findByIdempotencyKey(tenantId: string, idempotencyKey: string) {
    return prisma.message.findUnique({ where: { tenantId_idempotencyKey: { tenantId, idempotencyKey } }, include: withMedia })
  },

  /** Fil d'une conversation, du plus recent au plus ancien. */
  findThread(tenantId: string, chatId: string, opts: { before?: Date; limit: number }) {
    return prisma.message.findMany({
      where: { ...visibleIn(tenantId, chatId), ...(opts.before ? { createdAt: { lt: opts.before } } : {}) },
      include: withMedia,
      orderBy: { createdAt: "desc" },
      take: opts.limit,
    })
  },

  existsIncoming(sessionId: string, externalId: string) {
    return prisma.message.findFirst({ where: { sessionId, externalId, direction: "incoming" }, select: { id: true } }).then(Boolean)
  },

  findOutgoingByExternalId(tenantId: string, externalId: string) {
    return prisma.message.findFirst({ where: { tenantId, externalId, direction: "outgoing" } })
  },

  findPendingIdsOfBroadcast(tenantId: string, broadcastId: string) {
    return prisma.message.findMany({ where: { tenantId, broadcastId, status: { in: PENDING_STATUSES } }, select: { id: true } })
  },

  countByStatusForBroadcast(tenantId: string, broadcastId: string) {
    return prisma.message.groupBy({ by: ["status"], where: { tenantId, broadcastId }, _count: { _all: true } })
  },

  // ─── Ecriture ──────────────────────────────────────────────────

  create(data: Prisma.MessageUncheckedCreateInput) {
    return prisma.message.create({ data, include: withMedia })
  },

  createMany(rows: Prisma.MessageCreateManyInput[]) {
    return prisma.message.createManyAndReturn({ data: rows, select: { id: true } })
  },

  update(id: string, data: Prisma.MessageUncheckedUpdateInput) {
    return prisma.message.update({ where: { id }, data, include: withMedia })
  },

  /**
   * Change le statut uniquement si le message est dans l'un des statuts attendus
   * (operation atomique) ; retourne le nombre de messages modifies.
   */
  async transition(where: { id: string | { in: string[] }; tenantId?: string; direction?: string; from: string[] }, data: Prisma.MessageUpdateManyMutationInput) {
    const { from, ...rest } = where
    return (await prisma.message.updateMany({ where: { ...rest, status: { in: from } }, data })).count
  },

  /** Envois interrompus par un arret brutal : resultat inconnu. */
  async failInterrupted(error: string) {
    return (await prisma.message.updateMany({ where: { status: "processing" }, data: { status: "failed", error } })).count
  },

  // ─── Conversations (calcul de la vue boite de reception) ──────────

  findLastVisible(tenantId: string, chatId: string) {
    return prisma.message.findFirst({ where: visibleIn(tenantId, chatId), orderBy: { createdAt: "desc" } })
  },

  async findLastPushName(tenantId: string, chatId: string) {
    const row = await prisma.message.findFirst({
      where: { tenantId, chatId, pushName: { not: null } },
      orderBy: { createdAt: "desc" },
      select: { pushName: true },
    })
    return row?.pushName ?? null
  },

  async findLastOutgoingAt(tenantId: string, chatId: string) {
    const row = await prisma.message.findFirst({
      where: { ...visibleIn(tenantId, chatId), direction: "outgoing" },
      orderBy: { createdAt: "desc" },
      select: { createdAt: true },
    })
    return row?.createdAt ?? null
  },

  countIncomingSince(tenantId: string, chatId: string, since: Date | null) {
    return prisma.message.count({ where: { tenantId, chatId, direction: "incoming", ...(since ? { createdAt: { gt: since } } : {}) } })
  },

  // ─── Statistiques ──────────────────────────────────────────────

  count(tenantId: string | null) {
    return prisma.message.count({ where: scope(tenantId) })
  },

  countByStatusSince(tenantId: string | null, since: Date) {
    return prisma.message.groupBy({ by: ["status"], where: { ...scope(tenantId), createdAt: { gte: since } }, _count: { _all: true } })
  },

  /** Duree moyenne de traitement (ms) des messages envoyes depuis `since`. */
  async averageProcessingMs(tenantId: string | null, since: Date) {
    const res = await prisma.message.aggregate({
      where: { ...scope(tenantId), createdAt: { gte: since }, processingMs: { not: null } },
      _avg: { processingMs: true },
    })
    return res._avg.processingMs
  },
}

export type MessageRow = NonNullable<Awaited<ReturnType<typeof messagesRepository.findById>>>
