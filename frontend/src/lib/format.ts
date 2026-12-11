/** Libelles et formats d'affichage. */

const rtf = new Intl.RelativeTimeFormat("fr", { numeric: "auto" })

export function relative(d: string | Date | null | undefined): string {
  if (!d) return "—"
  const diff = (new Date(d).getTime() - Date.now()) / 1000
  const abs = Math.abs(diff)
  if (abs < 45) return diff < 0 ? "à l'instant" : "dans un instant"
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute")
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour")
  if (abs < 7 * 86400) return rtf.format(Math.round(diff / 86400), "day")
  return dateTime(d)
}

export function dateTime(d: string | Date | null | undefined): string {
  if (!d) return "—"
  return new Date(d).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })
}

export function time(d: string | Date): string {
  return new Date(d).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
}

export function dayLabel(d: string | Date): string {
  const date = new Date(d)
  const today = new Date()
  const yesterday = new Date(Date.now() - 86400_000)
  if (date.toDateString() === today.toDateString()) return "Aujourd'hui"
  if (date.toDateString() === yesterday.toDateString()) return "Hier"
  return date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })
}

export function bytes(n: number): string {
  if (n < 1024) return `${n} o`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} Ko`
  return `${(n / 1024 / 1024).toFixed(1)} Mo`
}

export function phone(chatId: string): string {
  if (chatId.endsWith("@g.us")) return "Groupe"
  return `+${chatId}`
}

export function initials(name: string | null | undefined, fallback = "?"): string {
  if (!name) return fallback
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || fallback
}

export type Tone = "green" | "yellow" | "red" | "blue" | "gray" | "purple"

export const STATUS: Record<string, { label: string; tone: Tone }> = {
  // sessions
  starting: { label: "Démarrage", tone: "yellow" },
  qr: { label: "En attente de scan", tone: "yellow" },
  connected: { label: "Connectée", tone: "green" },
  reconnecting: { label: "Reconnexion", tone: "yellow" },
  disconnected: { label: "Arrêtée", tone: "gray" },
  logged_out: { label: "Déliée", tone: "red" },
  // messages
  scheduled: { label: "Programmé", tone: "purple" },
  queued: { label: "En file", tone: "yellow" },
  sending: { label: "Envoi…", tone: "yellow" },
  sent: { label: "Envoyé", tone: "green" },
  delivered: { label: "Distribué", tone: "green" },
  read: { label: "Lu", tone: "blue" },
  failed: { label: "Échec", tone: "red" },
  cancelled: { label: "Annulé", tone: "gray" },
  received: { label: "Reçu", tone: "blue" },
  // divers
  active: { label: "Actif", tone: "green" },
  suspended: { label: "Suspendu", tone: "red" },
  success: { label: "Livré", tone: "green" },
  pending: { label: "En attente", tone: "yellow" },
}

export const DISCONNECT_REASONS: Record<string, string> = {
  stopped: "arrêtée manuellement",
  logout: "appareil délié",
  logged_out: "déconnectée depuis le téléphone",
  qr_timeout: "QR code expiré sans scan",
  shutdown: "redémarrage du service",
}

export const MESSAGE_TYPES: Record<string, string> = {
  text: "Texte",
  image: "Image",
  video: "Vidéo",
  audio: "Audio",
  document: "Document",
  location: "Localisation",
  interactive: "Boutons",
  interactive_reply: "Réponse bouton",
  sticker: "Sticker",
  reaction: "Réaction",
  contact: "Contact",
  unknown: "Autre",
}

export const WEBHOOK_EVENTS: Array<{ id: string; label: string }> = [
  { id: "message.received", label: "Message reçu" },
  { id: "message.sent", label: "Message envoyé" },
  { id: "message.delivered", label: "Message distribué" },
  { id: "message.read", label: "Message lu" },
  { id: "message.failed", label: "Échec d'envoi" },
  { id: "session.status", label: "Statut de session" },
]

export function messagePreview(m: { type: string; body: string }): string {
  if (m.body) return m.body
  return `[${MESSAGE_TYPES[m.type] ?? m.type}]`
}

/** Valeur pour <input type="datetime-local"> (heure locale). */
export function toLocalInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
