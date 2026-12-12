/**
 * Regles de publication des changements d'etat d'une session (fonctions pures).
 *   session.status        : tout changement d'etat (et chaque nouveau QR)
 *   session.connected     : passage a connected
 *   session.qr_updated    : nouveau QR / code d'appairage
 *   session.disconnected  : premiere perte de connexion (pas a chaque tentative de reconnexion)
 */
import type { EventType } from "../../infra/events.js"
import type { SessionStatus } from "./whatsapp.types.js"

const DOWN_STATES = new Set<string>(["reconnecting", "disconnected", "failed"])

export function statusEvents(previous: string | undefined, next: SessionStatus): EventType[] {
  const changed = previous !== next
  const events: EventType[] = []
  if (changed || next === "qr_required") events.push("session.status")
  if (next === "connected") events.push("session.connected")
  else if (next === "qr_required") events.push("session.qr_updated")
  else if (DOWN_STATES.has(next) && !DOWN_STATES.has(previous ?? "")) events.push("session.disconnected")
  return events
}

/** Faut-il historiser ce changement ? (une ligne par changement reel d'etat) */
export const isStatusChange = (previous: string | undefined, next: SessionStatus) => previous !== next
