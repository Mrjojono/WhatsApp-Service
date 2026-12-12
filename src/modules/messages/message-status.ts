/** Regles de statut des messages (fonctions pures). */
import { RECEIPT } from "../whatsapp/whatsapp.types.js"

/**
 * outgoing : scheduled -> queued -> processing -> sent -> delivered -> read  (ou failed / cancelled)
 * incoming : received
 */
export type MessageStatus = "scheduled" | "queued" | "processing" | "sent" | "delivered" | "read" | "failed" | "cancelled" | "received"

/** En attente d'envoi : encore annulable. */
export const PENDING_STATUSES: MessageStatus[] = ["scheduled", "queued"]
/** Pas (encore / plus) visibles dans les conversations. */
export const HIDDEN_STATUSES: MessageStatus[] = ["scheduled", "cancelled"]
/** Effectivement transmis a WhatsApp. */
export const SENT_STATUSES: MessageStatus[] = ["sent", "delivered", "read"]

const PROGRESS: Partial<Record<MessageStatus, number>> = { queued: 0, processing: 1, sent: 2, delivered: 3, read: 4 }

/** Statut correspondant a un accuse de reception WhatsApp (null = ignore). */
export function statusFromReceipt(code: number): MessageStatus | null {
  if (code === RECEIPT.ERROR) return "failed"
  if (code >= RECEIPT.READ) return "read"
  if (code === RECEIPT.DELIVERY_ACK) return "delivered"
  if (code === RECEIPT.SERVER_ACK) return "sent"
  return null
}

/** Un accuse ne fait jamais reculer un message (read ne redevient pas delivered). */
export const isProgress = (current: string, next: MessageStatus) =>
  next === "failed" || (PROGRESS[current as MessageStatus] ?? -1) < (PROGRESS[next] ?? -1)
