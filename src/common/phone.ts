/**
 * Normalisation des destinataires.
 * - numero de telephone : on garde les chiffres (format international sans "+")
 * - groupe : JID complet "xxxx@g.us"
 * Le "chatId" stocke en base est le numero (sans suffixe) ou le JID du groupe.
 */
import { badRequest } from "./errors.js"

const GROUP_RE = /^[0-9-]+@g\.us$/

export function normalizeChatId(input: string): string {
  const raw = input.trim()
  if (GROUP_RE.test(raw)) return raw
  const withoutSuffix = raw.replace(/@s\.whatsapp\.net$/, "")
  const digits = withoutSuffix.replace(/[^0-9]/g, "")
  if (digits.length < 7 || digits.length > 15) {
    throw badRequest(`Numero invalide : "${input}" (format international attendu, ex: 22890123456)`)
  }
  return digits
}

export function tryNormalizeChatId(input: string): string | null {
  try {
    return normalizeChatId(input)
  } catch {
    return null
  }
}

export function chatIdToJid(chatId: string): string {
  return chatId.includes("@") ? chatId : `${chatId}@s.whatsapp.net`
}

/** JID WhatsApp -> chatId ("228...@s.whatsapp.net" -> "228...", groupes inchanges). */
export function jidToChatId(jid: string): string {
  if (jid.endsWith("@s.whatsapp.net")) return jid.split("@")[0].split(":")[0]
  return jid
}

/** Normalise un numero facultatif (undefined si absent). */
export const normalizeOptionalChatId = (input?: string) => (input ? normalizeChatId(input) : undefined)
