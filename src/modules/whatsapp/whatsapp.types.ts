import { proto, type WAMessage } from "baileys"

/** Etat reel d'une connexion. */
export type SessionStatus = "created" | "connecting" | "qr_required" | "connected" | "reconnecting" | "disconnected" | "failed"

/** Message recu sur une session (consomme par le module messages). */
export interface IncomingEvent {
  sessionId: string
  tenantId: string
  message: WAMessage
}

/** Accuse de reception d'un message sortant (sent/delivered/read). */
export interface ReceiptEvent {
  sessionId: string
  tenantId: string
  externalId: string
  status: number // proto.WebMessageInfo.Status
}

/** Statuts d'accuse de reception WhatsApp. */
export const RECEIPT = proto.WebMessageInfo.Status
