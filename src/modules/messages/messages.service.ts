/**
 * Messages (API) : envoi (immediat ou programme, idempotent), historique,
 * annulation, relance. L'envoi effectif est fait par le worker (message-processor).
 */
import { conflict, orNotFound } from "../../common/errors.js"
import { futureOrNull } from "../../common/dates.js"
import type { PageParams } from "../../common/pagination.js"
import { normalizeChatId } from "../../common/phone.js"
import { splitList } from "../../common/schemas.js"
import { isUniqueViolation } from "../../infra/prisma.js"
import { conversationsService } from "../conversations/conversations.service.js"
import { PENDING_STATUSES } from "./message-status.js"
import { assertMediaUsable, pickSession } from "./message-routing.js"
import { outgoingRow, toOutgoingPayload } from "./messages.content.js"
import { toMessageDto } from "./messages.mapper.js"
import { messagesRepository } from "./messages.repository.js"
import type { ListMessagesQuery, SendMessageInput } from "./messages.schemas.js"
import { enqueueSend, removeSendJob } from "./send.queue.js"

/** Message existant pour une cle d'idempotence (requete rejouee). */
async function findDuplicate(tenantId: string, idempotencyKey?: string) {
  const existing = idempotencyKey ? await messagesRepository.findByIdempotencyKey(tenantId, idempotencyKey) : null
  return existing ? { message: toMessageDto(existing), duplicate: true } : null
}

/** Erreur explicite quand une transition de statut est refusee. */
async function rejectTransition(tenantId: string, id: string, reason: (status: string) => string): Promise<never> {
  const message = await orNotFound(messagesRepository.findOwned(tenantId, id), "Message")
  throw conflict(reason(message.status))
}

export const messagesService = {
  async send(tenantId: string, input: SendMessageInput) {
    const chatId = normalizeChatId(input.to)
    const payload = toOutgoingPayload(input, !!input.sessionId)
    const duplicate = await findDuplicate(tenantId, input.idempotencyKey)
    if (duplicate) return duplicate

    const scheduledAt = futureOrNull(input.scheduledAt)
    const sessionId = await pickSession(tenantId, input.sessionId, !!scheduledAt)
    await assertMediaUsable(tenantId, payload)

    let created
    try {
      created = await messagesRepository.create(outgoingRow(tenantId, sessionId, chatId, payload, { scheduledAt, idempotencyKey: input.idempotencyKey }))
    } catch (err) {
      // Course entre deux requetes avec la meme cle d'idempotence
      const raced = isUniqueViolation(err) ? await findDuplicate(tenantId, input.idempotencyKey) : null
      if (raced) return raced
      throw err
    }

    await enqueueSend(created.id, scheduledAt)
    if (!scheduledAt) await conversationsService.refreshQuietly(tenantId, chatId)
    return { message: toMessageDto(created), duplicate: false }
  },

  async list(tenantId: string, query: ListMessagesQuery) {
    const { page, limit, status, ...filter } = query
    const result = await messagesRepository.findPage(tenantId, { ...filter, statuses: splitList(status) }, { page, limit } satisfies PageParams)
    return { items: result.items.map(toMessageDto), total: result.total }
  },

  async get(tenantId: string, id: string) {
    return toMessageDto(await orNotFound(messagesRepository.findOwned(tenantId, id), "Message"))
  },

  /** Annule un message programme ou encore en file. */
  async cancel(tenantId: string, id: string) {
    const changed = await messagesRepository.transition({ id, tenantId, from: PENDING_STATUSES }, { status: "cancelled" })
    if (!changed) await rejectTransition(tenantId, id, (s) => `Ce message ne peut plus etre annule (statut : ${s})`)
    await removeSendJob(id)
    const message = await this.get(tenantId, id)
    await conversationsService.refreshQuietly(tenantId, message.chatId)
    return message
  },

  /** Relance un message en echec. */
  async retry(tenantId: string, id: string) {
    const changed = await messagesRepository.transition(
      { id, tenantId, direction: "outgoing", from: ["failed"] },
      { status: "queued", error: null, attempts: 0 },
    )
    if (!changed) await rejectTransition(tenantId, id, (s) => `Seuls les messages en echec peuvent etre relances (statut : ${s})`)
    await removeSendJob(id) // l'ancien job (echoue) bloquerait le meme jobId
    await enqueueSend(id)
    return this.get(tenantId, id)
  },
}

