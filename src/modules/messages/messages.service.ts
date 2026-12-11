import { randomUUID } from "node:crypto"
import type { Job } from "bullmq"
import { env } from "../../config/env.js"
import { AppError, badRequest, conflict, notFound, sessionNotConnected } from "../../infra/errors.js"
import { bus, type EventType } from "../../infra/events.js"
import { logger } from "../../infra/logger.js"
import { assertPublicUrl } from "../../infra/net.js"
import { chatIdToJid, normalizeChatId, tryNormalizeChatId } from "../../infra/phone.js"
import { Prisma, prisma } from "../../infra/prisma.js"
import { mediaService, serializeMedia } from "../media/media.service.js"
import { parseIncoming } from "../whatsapp/incoming.js"
import { buildContent, type OutgoingPayload } from "../whatsapp/outgoing.js"
import { RECEIPT, sessionManager, type IncomingEvent, type ReceiptEvent } from "../whatsapp/session-manager.js"
import {
  renderTemplate,
  toOutgoingPayload,
  type BroadcastInput,
  type ListMessagesQuery,
  type SendMessageInput,
} from "./messages.schemas.js"
import { enqueueSend, removeSendJob, type SendJob } from "./send.queue.js"

const log = logger.child({ module: "messages" })

const PENDING = ["scheduled", "queued"]
const STATUS_RANK: Record<string, number> = { queued: 0, processing: 1, sent: 2, delivered: 3, read: 4 }

type MessageRow = Prisma.MessageGetPayload<{ include: { media: true } }>

export function serializeMessage(m: MessageRow | (Omit<MessageRow, "media"> & { media?: MessageRow["media"] })) {
  const payload = (m.payload ?? null) as Record<string, unknown> | null
  const { pinnedSession: _pinned, ...publicPayload } = payload ?? {}
  return {
    id: m.id,
    sessionId: m.sessionId,
    direction: m.direction,
    chatId: m.chatId,
    from: m.direction === "incoming" ? m.participant ?? m.chatId : null,
    to: m.direction === "outgoing" ? m.chatId : null,
    participant: m.participant,
    pushName: m.pushName,
    type: m.type,
    body: m.body,
    payload: payload ? publicPayload : null,
    media: m.media ? serializeMedia(m.media) : null,
    status: m.status,
    error: m.error,
    attempts: m.attempts,
    externalId: m.externalId,
    broadcastId: m.broadcastId,
    idempotencyKey: m.idempotencyKey,
    scheduledAt: m.scheduledAt,
    sentAt: m.sentAt,
    deliveredAt: m.deliveredAt,
    readAt: m.readAt,
    createdAt: m.createdAt,
  }
}
export type SerializedMessage = ReturnType<typeof serializeMessage>

function publish(type: EventType, m: MessageRow) {
  bus.publish(type, m.tenantId, serializeMessage(m) as unknown as Record<string, unknown>)
}

/** Choisit la session d'envoi. Une session demandee doit appartenir au tenant. */
async function pickSession(tenantId: string, requested: string | undefined, scheduled: boolean): Promise<string> {
  if (requested) {
    const s = await prisma.waSession.findFirst({ where: { id: requested, tenantId }, select: { id: true } })
    if (!s) throw notFound(`Session "${requested}"`)
    if (!scheduled && !sessionManager.isConnected(s.id)) throw sessionNotConnected(`Session "${requested}" non connectee`)
    return s.id
  }
  const connected = sessionManager.connectedFor(tenantId)
  if (connected.length > 0) return connected[0]
  if (scheduled) {
    const any = await prisma.waSession.findFirst({ where: { tenantId, desiredState: "running" }, select: { id: true } })
    if (any) return any.id
  }
  throw sessionNotConnected("Aucune session WhatsApp connectee. Connectez une session avant d'envoyer.")
}

/** Verifie en amont les medias references (existence, URL autorisee). */
async function checkMedia(tenantId: string, payload: OutgoingPayload) {
  if (payload.media?.mediaId) await mediaService.get(payload.media.mediaId, tenantId)
  if (payload.media?.url) await assertPublicUrl(payload.media.url)
}

function futureDate(d?: Date) {
  return d && d.getTime() > Date.now() + 1000 ? d : null
}

export const messagesService = {
  async send(tenantId: string, input: SendMessageInput) {
    const chatId = normalizeChatId(input.to)
    const payload = toOutgoingPayload(input, !!input.sessionId)

    if (input.idempotencyKey) {
      const existing = await prisma.message.findUnique({
        where: { tenantId_idempotencyKey: { tenantId, idempotencyKey: input.idempotencyKey } },
        include: { media: true },
      })
      if (existing) return { message: serializeMessage(existing), duplicate: true }
    }

    const scheduledAt = futureDate(input.scheduledAt)
    const sessionId = await pickSession(tenantId, input.sessionId, !!scheduledAt)
    await checkMedia(tenantId, payload)

    let message: MessageRow
    try {
      message = await prisma.message.create({
        data: {
          tenantId,
          sessionId,
          direction: "outgoing",
          chatId,
          type: payload.type,
          body: payload.text ?? "",
          payload: payload as unknown as Prisma.InputJsonValue,
          mediaId: payload.media?.mediaId,
          status: scheduledAt ? "scheduled" : "queued",
          scheduledAt,
          idempotencyKey: input.idempotencyKey,
        },
        include: { media: true },
      })
    } catch (err) {
      // Course entre deux requetes avec la meme cle d'idempotence
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002" && input.idempotencyKey) {
        const existing = await prisma.message.findUniqueOrThrow({
          where: { tenantId_idempotencyKey: { tenantId, idempotencyKey: input.idempotencyKey } },
          include: { media: true },
        })
        return { message: serializeMessage(existing), duplicate: true }
      }
      throw err
    }

    await enqueueSend(message.id, scheduledAt)
    return { message: serializeMessage(message), duplicate: false }
  },

  async broadcast(tenantId: string, input: BroadcastInput) {
    const payloadBase = toOutgoingPayload(input, !!input.sessionId)
    const scheduledAt = futureDate(input.scheduledAt)
    const sessionId = await pickSession(tenantId, input.sessionId, !!scheduledAt)
    await checkMedia(tenantId, payloadBase)

    // Destinataires : numeros + contacts (par ID ou tag), dedoublonnes
    const recipients = new Map<string, { name?: string }>()
    const invalid: string[] = []
    for (const raw of input.to ?? []) {
      const chatId = tryNormalizeChatId(raw)
      if (chatId) recipients.set(chatId, {})
      else invalid.push(raw)
    }
    const contactFilters: Prisma.ContactWhereInput[] = []
    if (input.contactIds?.length) contactFilters.push({ id: { in: input.contactIds } })
    if (input.tags?.length) contactFilters.push({ tags: { hasSome: input.tags } })
    const known = await prisma.contact.findMany({
      where: { tenantId, OR: [...contactFilters, { phone: { in: [...recipients.keys()] } }] },
      select: { phone: true, name: true },
    })
    for (const c of known) recipients.set(c.phone, { name: c.name })

    if (recipients.size === 0) throw badRequest("Aucun destinataire valide", { invalid })
    if (recipients.size > 1000) throw badRequest("Maximum 1000 destinataires par diffusion")

    const broadcastId = `bc_${randomUUID()}`
    const rows = [...recipients.entries()].map(([chatId, info]) => {
      const text = renderTemplate(payloadBase.text, { name: info.name ?? "", phone: chatId })
      const payload: OutgoingPayload = { ...payloadBase, text }
      return {
        tenantId,
        sessionId,
        direction: "outgoing",
        chatId,
        type: payload.type,
        body: text ?? "",
        payload: payload as unknown as Prisma.InputJsonValue,
        mediaId: payload.media?.mediaId,
        status: scheduledAt ? "scheduled" : "queued",
        scheduledAt,
        broadcastId,
      }
    })
    const created = await prisma.message.createManyAndReturn({ data: rows, select: { id: true } })
    for (const r of created) await enqueueSend(r.id, scheduledAt)

    return { broadcastId, total: created.length, invalid, status: scheduledAt ? "scheduled" : "queued" }
  },

  async list(tenantId: string, q: ListMessagesQuery) {
    const where: Prisma.MessageWhereInput = { tenantId }
    if (q.direction) where.direction = q.direction
    if (q.status) where.status = { in: q.status.split(",").map((s) => s.trim()) }
    if (q.chatId) where.chatId = q.chatId
    if (q.sessionId) where.sessionId = q.sessionId
    if (q.broadcastId) where.broadcastId = q.broadcastId
    if (q.type) where.type = q.type
    if (q.q) where.body = { contains: q.q, mode: "insensitive" }
    if (q.since || q.until) where.createdAt = { gte: q.since, lte: q.until }

    const [rows, total] = await Promise.all([
      prisma.message.findMany({
        where,
        include: { media: true },
        orderBy: q.status === "scheduled" ? { scheduledAt: "asc" } : { createdAt: "desc" },
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      prisma.message.count({ where }),
    ])
    return { items: rows.map(serializeMessage), total }
  },

  async get(tenantId: string, id: string) {
    const m = await prisma.message.findFirst({ where: { id, tenantId }, include: { media: true } })
    if (!m) throw notFound("Message")
    return serializeMessage(m)
  },

  async cancel(tenantId: string, id: string) {
    const res = await prisma.message.updateMany({
      where: { id, tenantId, status: { in: PENDING } },
      data: { status: "cancelled" },
    })
    if (res.count === 0) {
      const m = await prisma.message.findFirst({ where: { id, tenantId }, select: { status: true } })
      if (!m) throw notFound("Message")
      throw conflict(`Ce message ne peut plus etre annule (statut : ${m.status})`)
    }
    await removeSendJob(id)
    return this.get(tenantId, id)
  },

  async retry(tenantId: string, id: string) {
    const res = await prisma.message.updateMany({
      where: { id, tenantId, status: "failed", direction: "outgoing" },
      data: { status: "queued", error: null, attempts: 0 },
    })
    if (res.count === 0) {
      const m = await prisma.message.findFirst({ where: { id, tenantId }, select: { status: true } })
      if (!m) throw notFound("Message")
      throw conflict(`Seuls les messages en echec peuvent etre relances (statut : ${m.status})`)
    }
    await removeSendJob(id) // l'ancien job (echoue) bloquerait le meme jobId
    await enqueueSend(id)
    return this.get(tenantId, id)
  },

  async broadcastSummary(tenantId: string, broadcastId: string) {
    const groups = await prisma.message.groupBy({
      by: ["status"],
      where: { tenantId, broadcastId },
      _count: { _all: true },
    })
    if (groups.length === 0) throw notFound("Diffusion")
    const byStatus = Object.fromEntries(groups.map((g) => [g.status, g._count._all]))
    const total = groups.reduce((n, g) => n + g._count._all, 0)
    return { broadcastId, total, byStatus }
  },

  async cancelBroadcast(tenantId: string, broadcastId: string) {
    const pending = await prisma.message.findMany({
      where: { tenantId, broadcastId, status: { in: PENDING } },
      select: { id: true },
    })
    await prisma.message.updateMany({
      where: { id: { in: pending.map((p) => p.id) }, status: { in: PENDING } },
      data: { status: "cancelled" },
    })
    for (const p of pending) await removeSendJob(p.id)
    return { cancelled: pending.length }
  },

  async conversations(tenantId: string, opts: { q?: string; limit: number; offset: number }) {
    const search = opts.q ? `%${opts.q}%` : null
    const rows = await prisma.$queryRaw<
      Array<{
        chatId: string
        id: string
        body: string
        type: string
        direction: string
        status: string
        createdAt: Date
        pushName: string | null
        contactName: string | null
        unanswered: bigint
      }>
    >`
      SELECT c.*, ct.name AS "contactName",
        (SELECT COUNT(*) FROM "Message" x
          WHERE x."tenantId" = ${tenantId} AND x."chatId" = c."chatId" AND x.direction = 'incoming'
            AND x."createdAt" > COALESCE((SELECT MAX(o."createdAt") FROM "Message" o
              WHERE o."tenantId" = ${tenantId} AND o."chatId" = c."chatId" AND o.direction = 'outgoing'
                AND o.status NOT IN ('scheduled', 'cancelled')), 'epoch')) AS unanswered
      FROM (
        SELECT DISTINCT ON (m."chatId") m."chatId", m.id, m.body, m.type, m.direction, m.status, m."createdAt",
          (SELECT p."pushName" FROM "Message" p WHERE p."tenantId" = ${tenantId} AND p."chatId" = m."chatId"
             AND p."pushName" IS NOT NULL ORDER BY p."createdAt" DESC LIMIT 1) AS "pushName"
        FROM "Message" m
        WHERE m."tenantId" = ${tenantId} AND m.status NOT IN ('scheduled', 'cancelled')
        ORDER BY m."chatId", m."createdAt" DESC
      ) c
      LEFT JOIN "Contact" ct ON ct."tenantId" = ${tenantId} AND ct.phone = c."chatId"
      WHERE (${search}::text IS NULL OR c."chatId" ILIKE ${search} OR ct.name ILIKE ${search} OR c."pushName" ILIKE ${search})
      ORDER BY c."createdAt" DESC
      LIMIT ${opts.limit} OFFSET ${opts.offset}`

    return rows.map((r) => ({
      chatId: r.chatId,
      name: r.contactName ?? r.pushName ?? null,
      contactName: r.contactName,
      pushName: r.pushName,
      isGroup: r.chatId.endsWith("@g.us"),
      unanswered: Number(r.unanswered),
      lastMessage: { id: r.id, body: r.body, type: r.type, direction: r.direction, status: r.status, createdAt: r.createdAt },
    }))
  },

  async thread(tenantId: string, chatId: string, opts: { before?: Date; limit: number }) {
    const rows = await prisma.message.findMany({
      where: {
        tenantId,
        chatId,
        status: { notIn: ["scheduled", "cancelled"] },
        ...(opts.before ? { createdAt: { lt: opts.before } } : {}),
      },
      include: { media: true },
      orderBy: { createdAt: "desc" },
      take: opts.limit,
    })
    return { messages: rows.reverse().map(serializeMessage), hasMore: rows.length === opts.limit }
  },

  // ─── Traitement asynchrone ──────────────────────────────────────

  /** Envoi effectif (appele par le worker BullMQ). */
  async processSend(messageId: string, job?: Pick<Job<SendJob>, "attemptsMade" | "opts">) {
    // Prise atomique : un message annule entre-temps n'est jamais envoye
    const claimed = await prisma.message.updateMany({
      where: { id: messageId, status: { in: PENDING } },
      data: { status: "processing", attempts: { increment: 1 } },
    })
    if (claimed.count === 0) return { skipped: true }

    const msg = await prisma.message.findUniqueOrThrow({ where: { id: messageId } })
    const payload = msg.payload as unknown as OutgoingPayload

    try {
      let sessionId = msg.sessionId
      if (!payload.pinnedSession && (!sessionId || !sessionManager.isConnected(sessionId))) {
        sessionId = sessionManager.connectedFor(msg.tenantId)[0] ?? sessionId
      }
      if (!sessionId) throw sessionNotConnected("Aucune session disponible")

      const jid = chatIdToJid(msg.chatId)
      let externalId: string | null
      let extra: Record<string, unknown> = {}
      if (payload.type === "interactive") {
        const res = await sessionManager.sendInteractive(sessionId, jid, payload.text ?? "", payload.footer, payload.buttons ?? [])
        externalId = res.externalId
        extra = { deliveredAs: res.mode }
      } else {
        const media = payload.media ? await mediaService.resolve(msg.tenantId, payload.media) : undefined
        externalId = await sessionManager.sendContent(sessionId, jid, buildContent(payload, media))
      }

      const updated = await prisma.message.update({
        where: { id: messageId },
        data: {
          status: "sent",
          sessionId,
          externalId,
          error: null,
          sentAt: new Date(),
          ...(Object.keys(extra).length ? { payload: { ...payload, ...extra } as unknown as Prisma.InputJsonValue } : {}),
        },
        include: { media: true },
      })
      publish("message.status", updated)
      return { sent: true, externalId }
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err)
      const permanent = err instanceof AppError && err.status === 400
      const maxAttempts = job?.opts.attempts ?? env.SEND_MAX_ATTEMPTS
      const isFinal = permanent || !job || job.attemptsMade + 1 >= maxAttempts

      const updated = await prisma.message.update({
        where: { id: messageId },
        data: { status: isFinal ? "failed" : "queued", error },
        include: { media: true },
      })
      log.warn({ messageId, error, final: isFinal }, "Echec d'envoi")
      if (isFinal) {
        publish("message.failed", updated)
        return { sent: false, error }
      }
      throw err // BullMQ reessaiera avec backoff
    }
  },

  /** Message entrant : stockage (+ media) puis publication de l'evenement. */
  async handleIncoming({ sessionId, tenantId, message }: IncomingEvent) {
    const parsed = parseIncoming(message)
    if (!parsed) return

    if (parsed.externalId) {
      const dup = await prisma.message.findFirst({
        where: { sessionId, externalId: parsed.externalId, direction: "incoming" },
        select: { id: true },
      })
      if (dup) return
    }

    let mediaId: string | null = null
    let payload = parsed.payload
    if (parsed.media) {
      const tenant = await prisma.tenant.findUnique({ where: { id: tenantId }, select: { storeIncomingMedia: true } })
      const tooBig = parsed.media.size != null && parsed.media.size > env.MEDIA_MAX_BYTES
      if (tenant?.storeIncomingMedia && !tooBig) {
        try {
          const buffer = await sessionManager.downloadMedia(sessionId, message)
          const media = await mediaService.save(tenantId, buffer, parsed.media.mimeType, parsed.media.fileName, "incoming")
          mediaId = media.id
        } catch (err) {
          log.warn({ sessionId, err: (err as Error).message }, "Echec telechargement media entrant")
          payload = { ...payload, mediaError: (err as Error).message }
        }
      } else {
        payload = { ...payload, mediaSkipped: tooBig ? "too_large" : "disabled", mimeType: parsed.media.mimeType }
      }
    }

    const created = await prisma.message.create({
      data: {
        tenantId,
        sessionId,
        direction: "incoming",
        chatId: parsed.chatId,
        participant: parsed.participant,
        pushName: parsed.pushName,
        type: parsed.type,
        body: parsed.body,
        payload: (payload ?? undefined) as Prisma.InputJsonValue | undefined,
        mediaId,
        status: "received",
        externalId: parsed.externalId,
        deliveredAt: parsed.timestamp,
      },
      include: { media: true },
    })
    publish(parsed.type === "reaction" ? "message.reaction" : "message.received", created)
  },

  /** Accuse de reception WhatsApp -> statut sent/delivered/read/failed. */
  async handleReceipt({ tenantId, externalId, status }: ReceiptEvent) {
    const next =
      status === RECEIPT.ERROR
        ? "failed"
        : status >= RECEIPT.READ
          ? "read"
          : status === RECEIPT.DELIVERY_ACK
            ? "delivered"
            : status === RECEIPT.SERVER_ACK
              ? "sent"
              : null
    if (!next) return

    const msg = await prisma.message.findFirst({ where: { tenantId, externalId, direction: "outgoing" } })
    if (!msg) return
    if (next !== "failed" && (STATUS_RANK[msg.status] ?? -1) >= STATUS_RANK[next]) return

    const now = new Date()
    const updated = await prisma.message.update({
      where: { id: msg.id },
      data: {
        status: next,
        ...(next === "delivered" ? { deliveredAt: now } : {}),
        ...(next === "read" ? { readAt: now, deliveredAt: msg.deliveredAt ?? now } : {}),
        ...(next === "failed" ? { error: "Rejete par WhatsApp" } : {}),
      },
      include: { media: true },
    })
    publish(next === "failed" ? "message.failed" : "message.status", updated)
  },

  /** Au demarrage : les envois interrompus par un arret brutal ont un resultat inconnu. */
  async recoverInterrupted() {
    const res = await prisma.message.updateMany({
      where: { status: "processing" },
      data: { status: "failed", error: "Envoi interrompu (redemarrage du service) : resultat inconnu, relancez si besoin" },
    })
    return res.count
  },
}

/** Branche le module sur les evenements du gestionnaire de sessions. */
export function wireMessageEvents() {
  sessionManager.on("incoming", (e: IncomingEvent) => {
    messagesService.handleIncoming(e).catch((err: Error) => log.error({ err: err.message }, "Echec traitement message entrant"))
  })
  sessionManager.on("receipt", (e: ReceiptEvent) => {
    messagesService.handleReceipt(e).catch((err: Error) => log.error({ err: err.message }, "Echec traitement accuse"))
  })
}
