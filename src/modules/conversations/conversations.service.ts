/**
 * Conversations : vue "boite de reception" tenue a jour a chaque message
 * (refresh), et fil d'une conversation.
 */
import { errorMessage } from "../../common/errors.js"
import { logger } from "../../infra/logger.js"
import { contactsRepository } from "../contacts/contacts.repository.js"
import { toMessageDto } from "../messages/messages.mapper.js"
import { messagesRepository } from "../messages/messages.repository.js"
import { toConversationDto } from "./conversations.mapper.js"
import { conversationsRepository } from "./conversations.repository.js"

const log = logger.child({ module: "conversations" })

export const conversationsService = {
  /** Recalcule la conversation (dernier message visible, nom, messages sans reponse). */
  async refresh(tenantId: string, chatId: string) {
    const last = await messagesRepository.findLastVisible(tenantId, chatId)
    if (!last) {
      await conversationsRepository.delete(tenantId, chatId)
      return
    }
    const [pushName, lastReplyAt] = await Promise.all([
      messagesRepository.findLastPushName(tenantId, chatId),
      messagesRepository.findLastOutgoingAt(tenantId, chatId),
    ])
    await conversationsRepository.upsert(tenantId, chatId, {
      pushName,
      lastMessageId: last.id,
      lastMessageAt: last.createdAt,
      lastDirection: last.direction,
      lastType: last.type,
      lastBody: last.body,
      lastStatus: last.status,
      unanswered: await messagesRepository.countIncomingSince(tenantId, chatId, lastReplyAt),
    })
  },

  /** Variante sans echec : une vue a jour ne doit jamais bloquer le traitement d'un message. */
  async refreshQuietly(tenantId: string, chatId: string) {
    await this.refresh(tenantId, chatId).catch((err) => log.error({ tenantId, chatId, err: errorMessage(err) }, "Echec mise a jour conversation"))
  },

  async list(tenantId: string, opts: { q?: string; limit: number; offset: number }) {
    const chatIds = opts.q ? await contactsRepository.phonesMatchingName(tenantId, opts.q) : undefined
    const rows = await conversationsRepository.list(tenantId, { ...opts, chatIds })
    const names = await contactsRepository.namesByPhone(tenantId, rows.map((r) => r.chatId))
    return rows.map((r) => toConversationDto(r, names.get(r.chatId) ?? null))
  },

  /** Fil du plus ancien au plus recent ; `before` pour charger la page precedente. */
  async thread(tenantId: string, chatId: string, opts: { before?: Date; limit: number }) {
    const rows = await messagesRepository.findThread(tenantId, chatId, opts)
    return { messages: rows.reverse().map(toMessageDto), hasMore: rows.length === opts.limit }
  },
}
