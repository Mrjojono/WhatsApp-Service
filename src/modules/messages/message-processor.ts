/**
 * Traitement asynchrone des messages :
 *  - envoi effectif (worker BullMQ) avec reessais ;
 *  - messages entrants (stockage + media) ;
 *  - accuses de reception (sent / delivered / read / failed).
 * Chaque changement est publie sur le bus (webhooks, temps reel), met a jour la
 * conversation et les compteurs de consommation.
 */
import type { Job } from "bullmq"
import { env } from "../../config/env.js"
import { chatIdToJid } from "../../common/phone.js"
import { AppError, errorMessage } from "../../common/errors.js"
import { bus, type EventType } from "../../infra/events.js"
import { logger } from "../../infra/logger.js"
import { asJson } from "../../infra/prisma.js"
import { conversationsService } from "../conversations/conversations.service.js"
import { mediaService } from "../media/media.service.js"
import { tenantsRepository } from "../tenants/tenants.repository.js"
import { usageService } from "../usage/usage.service.js"
import { parseIncoming, type ParsedIncoming } from "../whatsapp/incoming.js"
import { buildContent, buildTextFallback, type OutgoingPayload } from "../whatsapp/outgoing.js"
import { sessionManager } from "../whatsapp/session-manager.js"
import type { IncomingEvent, ReceiptEvent } from "../whatsapp/whatsapp.types.js"
import { isProgress, PENDING_STATUSES, statusFromReceipt } from "./message-status.js"
import { resolveSendingSession } from "./message-routing.js"
import { toMessageDto } from "./messages.mapper.js"
import { messagesRepository, type MessageRow } from "./messages.repository.js"
import type { SendJob } from "./send.queue.js"

const log = logger.child({ module: "messages" })

type SendAttempt = Pick<Job<SendJob>, "attemptsMade" | "opts">

/** Publie l'evenement et met a jour la conversation du message. */
async function announce(type: EventType, message: MessageRow) {
  bus.publish(type, message.tenantId, toMessageDto(message) as unknown as Record<string, unknown>)
  await conversationsService.refreshQuietly(message.tenantId, message.chatId)
}

/** Transmet le message a WhatsApp ; retourne l'identifiant WhatsApp et le mode d'envoi des boutons. */
async function transmit(message: MessageRow, sessionId: string, payload: OutgoingPayload) {
  const jid = chatIdToJid(message.chatId)
  if (payload.type === "interactive") {
    const res = await sessionManager.sendInteractive(sessionId, jid, payload.text ?? "", payload.footer, payload.buttons ?? [])
    return { externalId: res.externalId, deliveredAs: res.mode }
  }
  const media = payload.media ? await mediaService.resolve(message.tenantId, payload.media) : undefined
  return { externalId: await sessionManager.sendContent(sessionId, jid, buildContent(payload, media)), deliveredAs: undefined }
}

/**
 * Boutons refuses apres coup par WhatsApp (accuse d'erreur, ex. 479) : le refus arrive
 * apres l'envoi, donc le repli synchrone de sendInteractive ne s'est pas declenche.
 * On renvoie le message en texte avec les choix numerotes. Retourne false si rien n'a ete renvoye.
 */
async function resendButtonsAsText(message: Pick<MessageRow, "id" | "type" | "payload" | "sessionId" | "chatId">) {
  const payload = message.payload as unknown as OutgoingPayload
  if (message.type !== "interactive" || payload.deliveredAs === "text" || !message.sessionId) return false
  try {
    const text = buildTextFallback(payload.text ?? "", payload.footer, payload.buttons ?? [])
    const externalId = await sessionManager.sendContent(message.sessionId, chatIdToJid(message.chatId), { text })
    const resent = await messagesRepository.update(message.id, {
      status: "sent",
      externalId,
      error: null,
      payload: asJson({ ...payload, deliveredAs: "text" }),
    })
    log.info({ messageId: message.id, refused: payload.deliveredAs }, "Boutons refuses par WhatsApp : message renvoye en texte")
    await announce("message.status", resent)
    return true
  } catch (err) {
    log.warn({ messageId: message.id, err: errorMessage(err) }, "Echec du renvoi en texte")
    return false
  }
}

/** Echec definitif : erreur de requete (400) ou derniere tentative. */
const isFinalFailure = (err: unknown, job?: SendAttempt) =>
  (err instanceof AppError && err.status === 400) || !job || job.attemptsMade + 1 >= (job.opts.attempts ?? env.SEND_MAX_ATTEMPTS)

/** Media d'un message entrant : stocke si le tenant l'autorise, sinon la raison est notee. */
async function storeIncomingMedia({ sessionId, tenantId, message }: IncomingEvent, parsed: ParsedIncoming) {
  let payload = parsed.payload
  if (!parsed.media) return { mediaId: null, payload }

  const settings = await tenantsRepository.findSettings(tenantId)
  const tooBig = parsed.media.size != null && parsed.media.size > env.MEDIA_MAX_BYTES
  if (!settings?.storeIncomingMedia || tooBig) {
    return { mediaId: null, payload: { ...payload, mediaSkipped: tooBig ? "too_large" : "disabled", mimeType: parsed.media.mimeType } }
  }
  try {
    const buffer = await sessionManager.downloadMedia(sessionId, message)
    const media = await mediaService.save(tenantId, buffer, parsed.media.mimeType, parsed.media.fileName, "incoming")
    return { mediaId: media.id, payload }
  } catch (err) {
    log.warn({ sessionId, err: errorMessage(err) }, "Echec telechargement media entrant")
    payload = { ...payload, mediaError: errorMessage(err) }
    return { mediaId: null, payload }
  }
}

export const messageProcessor = {
  /** Envoi effectif (appele par le worker). Leve une erreur pour que BullMQ reessaie. */
  async processSend(messageId: string, job?: SendAttempt) {
    // Prise atomique : un message annule entre-temps n'est jamais envoye
    const claimed = await messagesRepository.transition({ id: messageId, from: PENDING_STATUSES }, { status: "processing", attempts: { increment: 1 } })
    if (!claimed) return { skipped: true }

    const message = (await messagesRepository.findById(messageId))!
    const payload = message.payload as unknown as OutgoingPayload
    try {
      const sessionId = resolveSendingSession(message.tenantId, message.sessionId, !!payload.pinnedSession)
      const { externalId, deliveredAs } = await transmit(message, sessionId, payload)
      const sent = await messagesRepository.update(messageId, {
        status: "sent",
        sessionId,
        externalId,
        error: null,
        sentAt: new Date(),
        processingMs: Date.now() - (message.scheduledAt ?? message.createdAt).getTime(),
        ...(deliveredAs ? { payload: asJson({ ...payload, deliveredAs }) } : {}),
      })
      await usageService.record(message.tenantId, "sent")
      await announce("message.status", sent)
      return { sent: true, externalId }
    } catch (err) {
      const error = errorMessage(err)
      const final = isFinalFailure(err, job)
      const failed = await messagesRepository.update(messageId, { status: final ? "failed" : "queued", error })
      log.warn({ messageId, error, final }, "Echec d'envoi")
      if (!final) throw err // BullMQ reessaiera avec backoff
      await usageService.record(message.tenantId, "failed")
      await announce("message.failed", failed)
      return { sent: false, error }
    }
  },

  /** Message entrant : stockage (+ media) puis publication. Les doublons sont ignores. */
  async handleIncoming(event: IncomingEvent) {
    const parsed = parseIncoming(event.message)
    if (!parsed) return
    if (parsed.externalId && (await messagesRepository.existsIncoming(event.sessionId, parsed.externalId))) return

    const { mediaId, payload } = await storeIncomingMedia(event, parsed)
    const created = await messagesRepository.create({
      tenantId: event.tenantId,
      sessionId: event.sessionId,
      direction: "incoming",
      chatId: parsed.chatId,
      participant: parsed.participant,
      pushName: parsed.pushName,
      type: parsed.type,
      body: parsed.body,
      payload: payload ? asJson(payload) : undefined,
      mediaId,
      status: "received",
      externalId: parsed.externalId,
      deliveredAt: parsed.timestamp,
    })
    await usageService.record(event.tenantId, "received")
    await announce(parsed.type === "reaction" ? "message.reaction" : "message.received", created)
  },

  /** Accuse de reception WhatsApp -> statut sent / delivered / read / failed. */
  async handleReceipt({ tenantId, externalId, status }: ReceiptEvent) {
    const next = statusFromReceipt(status)
    if (!next) return
    const message = await messagesRepository.findOutgoingByExternalId(tenantId, externalId)
    if (!message || !isProgress(message.status, next)) return
    if (next === "failed" && (await resendButtonsAsText(message))) return

    const now = new Date()
    const updated = await messagesRepository.update(message.id, {
      status: next,
      ...(next === "delivered" ? { deliveredAt: now } : {}),
      ...(next === "read" ? { readAt: now, deliveredAt: message.deliveredAt ?? now } : {}),
      ...(next === "failed" ? { error: "Rejete par WhatsApp" } : {}),
    })
    if (next === "failed") await usageService.record(tenantId, "failed")
    await announce(next === "failed" ? "message.failed" : "message.status", updated)
  },

  /** Au demarrage : les envois interrompus par un arret brutal ont un resultat inconnu. */
  recoverInterrupted() {
    return messagesRepository.failInterrupted("Envoi interrompu (redemarrage du service) : resultat inconnu, relancez si besoin")
  },
}

/** Branche le traitement sur les evenements du gestionnaire de sessions. */
export function wireMessageEvents() {
  sessionManager.on("incoming", (e: IncomingEvent) => {
    messageProcessor.handleIncoming(e).catch((err) => log.error({ err: errorMessage(err) }, "Echec traitement message entrant"))
  })
  sessionManager.on("receipt", (e: ReceiptEvent) => {
    messageProcessor.handleReceipt(e).catch((err) => log.error({ err: errorMessage(err) }, "Echec traitement accuse"))
  })
}
