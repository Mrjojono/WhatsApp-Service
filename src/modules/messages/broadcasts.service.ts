/** Diffusions : un meme message vers plusieurs destinataires (numeros, contacts, tags). */
import { randomUUID } from "node:crypto"
import { countsByKey, sum } from "../../common/collections.js"
import { badRequest, notFound } from "../../common/errors.js"
import { futureOrNull } from "../../common/dates.js"
import { tryNormalizeChatId } from "../../common/phone.js"
import { contactsRepository } from "../contacts/contacts.repository.js"
import { PENDING_STATUSES } from "./message-status.js"
import { assertMediaUsable, pickSession } from "./message-routing.js"
import { outgoingRow, renderTemplate, toOutgoingPayload } from "./messages.content.js"
import { messagesRepository } from "./messages.repository.js"
import type { BroadcastInput } from "./messages.schemas.js"
import { enqueueSend, removeSendJob } from "./send.queue.js"

const MAX_RECIPIENTS = 1000

/** Destinataires dedoublonnes (chatId -> nom du contact) et numeros invalides. */
async function resolveRecipients(tenantId: string, input: BroadcastInput) {
  const recipients = new Map<string, string>()
  const invalid: string[] = []
  for (const raw of input.to ?? []) {
    const chatId = tryNormalizeChatId(raw)
    if (chatId) recipients.set(chatId, "")
    else invalid.push(raw)
  }
  const contacts = await contactsRepository.findRecipients(tenantId, { ids: input.contactIds, tags: input.tags, phones: [...recipients.keys()] })
  for (const c of contacts) recipients.set(c.phone, c.name)

  if (recipients.size === 0) throw badRequest("Aucun destinataire valide", { invalid })
  if (recipients.size > MAX_RECIPIENTS) throw badRequest(`Maximum ${MAX_RECIPIENTS} destinataires par diffusion`)
  return { recipients, invalid }
}

export const broadcastsService = {
  async create(tenantId: string, input: BroadcastInput) {
    const template = toOutgoingPayload(input, !!input.sessionId)
    const scheduledAt = futureOrNull(input.scheduledAt)
    const sessionId = await pickSession(tenantId, input.sessionId, !!scheduledAt)
    await assertMediaUsable(tenantId, template)
    const { recipients, invalid } = await resolveRecipients(tenantId, input)

    const broadcastId = `bc_${randomUUID()}`
    const rows = [...recipients].map(([chatId, name]) => {
      const payload = { ...template, text: renderTemplate(template.text, { name, phone: chatId }) }
      return outgoingRow(tenantId, sessionId, chatId, payload, { scheduledAt, broadcastId })
    })
    const created = await messagesRepository.createMany(rows)
    for (const { id } of created) await enqueueSend(id, scheduledAt)

    return { broadcastId, total: created.length, invalid, status: scheduledAt ? "scheduled" : "queued" }
  },

  /** Bilan : nombre de messages par statut. */
  async summary(tenantId: string, broadcastId: string) {
    const byStatus = countsByKey(await messagesRepository.countByStatusForBroadcast(tenantId, broadcastId), "status")
    const total = sum(Object.values(byStatus))
    if (total === 0) throw notFound("Diffusion")
    return { broadcastId, total, byStatus }
  },

  /** Annule les envois restants. */
  async cancel(tenantId: string, broadcastId: string) {
    const ids = (await messagesRepository.findPendingIdsOfBroadcast(tenantId, broadcastId)).map((m) => m.id)
    await messagesRepository.transition({ id: { in: ids }, from: PENDING_STATUSES }, { status: "cancelled" })
    for (const id of ids) await removeSendJob(id)
    return { cancelled: ids.length }
  },
}
