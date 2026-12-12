/** Regles d'affichage d'une carte de session (fonctions pures). */
import type { Session } from "$lib/api/types"
import { relative } from "$lib/utils/format"
import { DISCONNECT_REASONS } from "$lib/utils/labels"

/** Le QR / code d'appairage est attendu */
export const awaitingLink = (s: Session) => s.status === "qr_required" || s.status === "connecting"

/** La session doit tourner (sinon bouton « Connecter ») */
export const isRunning = (s: Session) => s.desiredState === "running"

export function phoneLine(s: Session) {
  return `${s.phoneNumber ? `+${s.phoneNumber}` : "Non liée"}${s.pushName ? ` · ${s.pushName}` : ""}`
}

export function statusDetail(s: Session) {
  if (s.status === "connected") return `depuis ${relative(s.connectedAt)}`
  if (s.lastDisconnectReason) return DISCONNECT_REASONS[s.lastDisconnectReason] ?? s.lastDisconnectReason
  return ""
}
