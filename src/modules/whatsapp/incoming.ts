/**
 * Analyse d'un message WhatsApp entrant (fonction pure, testee unitairement).
 * Transforme un WAMessage Baileys en structure simple stockable et envoyable en webhook.
 */
import {
  getContentType,
  isJidGroup,
  isJidNewsletter,
  isJidStatusBroadcast,
  normalizeMessageContent,
  type WAMessage,
  type WAMessageKey,
} from "baileys"
import { jidToChatId } from "../../common/phone.js"

export type MediaKind = "image" | "video" | "audio" | "document" | "sticker"

export interface ParsedIncoming {
  externalId: string
  chatId: string
  isGroup: boolean
  participant: string | null
  pushName: string | null
  type: string
  body: string
  payload: Record<string, unknown> | null
  media: { kind: MediaKind; mimeType: string; fileName: string | null; size: number | null } | null
  timestamp: Date
}

/** Prefere le JID "numero" (PN) au JID "LID" quand Baileys fournit les deux. */
function pickJid(primary?: string | null, alt?: string | null): string {
  const p = primary ?? ""
  if (p.endsWith("@lid") && alt) return alt
  return p
}

function toNumber(v: unknown): number | null {
  if (v == null) return null
  const n = typeof v === "number" ? v : Number(String(v))
  return Number.isFinite(n) ? n : null
}

/** Retourne null pour les messages a ignorer (statuts, protocole, newsletters...). */
export function parseIncoming(msg: WAMessage): ParsedIncoming | null {
  const key = msg.key as WAMessageKey
  const remoteJid = pickJid(key.remoteJid, key.remoteJidAlt)
  if (!remoteJid || isJidStatusBroadcast(remoteJid) || isJidNewsletter(remoteJid)) return null

  const content = normalizeMessageContent(msg.message)
  const contentType = getContentType(content ?? undefined)
  if (!content || !contentType) return null
  if (contentType === "protocolMessage" || contentType === "senderKeyDistributionMessage") return null

  const isGroup = !!isJidGroup(remoteJid)
  const participant = isGroup ? jidToChatId(pickJid(key.participant, key.participantAlt)) : null

  const base = {
    externalId: key.id ?? "",
    chatId: jidToChatId(remoteJid),
    isGroup,
    participant,
    pushName: msg.pushName ?? null,
    timestamp: new Date((toNumber(msg.messageTimestamp) ?? Date.now() / 1000) * 1000),
  }

  const media = (kind: MediaKind, m: { mimetype?: string | null; fileName?: string | null; fileLength?: unknown }) => ({
    kind,
    mimeType: m.mimetype ?? "application/octet-stream",
    fileName: m.fileName ?? null,
    size: toNumber(m.fileLength),
  })

  switch (contentType) {
    case "conversation":
      return { ...base, type: "text", body: content.conversation ?? "", payload: null, media: null }

    case "extendedTextMessage": {
      const m = content.extendedTextMessage!
      const quotedId = m.contextInfo?.stanzaId ?? null
      return {
        ...base,
        type: "text",
        body: m.text ?? "",
        payload: quotedId ? { quotedMessageId: quotedId } : null,
        media: null,
      }
    }

    case "imageMessage": {
      const m = content.imageMessage!
      return { ...base, type: "image", body: m.caption ?? "", payload: null, media: media("image", m) }
    }
    case "videoMessage": {
      const m = content.videoMessage!
      return { ...base, type: "video", body: m.caption ?? "", payload: null, media: media("video", m) }
    }
    case "audioMessage": {
      const m = content.audioMessage!
      return { ...base, type: "audio", body: "", payload: { ptt: !!m.ptt, seconds: m.seconds ?? null }, media: media("audio", m) }
    }
    case "documentMessage": {
      const m = content.documentMessage!
      return { ...base, type: "document", body: m.caption ?? m.fileName ?? "", payload: null, media: media("document", m) }
    }
    case "documentWithCaptionMessage": {
      const m = content.documentWithCaptionMessage?.message?.documentMessage
      if (!m) break
      return { ...base, type: "document", body: m.caption ?? m.fileName ?? "", payload: null, media: media("document", m) }
    }
    case "stickerMessage": {
      const m = content.stickerMessage!
      return { ...base, type: "sticker", body: "", payload: null, media: media("sticker", m) }
    }

    case "locationMessage":
    case "liveLocationMessage": {
      const m = (content.locationMessage ?? content.liveLocationMessage)!
      const loc = m as { degreesLatitude?: number | null; degreesLongitude?: number | null; name?: string | null; address?: string | null }
      return {
        ...base,
        type: "location",
        body: loc.name ?? loc.address ?? "",
        payload: {
          latitude: loc.degreesLatitude ?? null,
          longitude: loc.degreesLongitude ?? null,
          name: loc.name ?? null,
          address: loc.address ?? null,
        },
        media: null,
      }
    }

    case "contactMessage": {
      const m = content.contactMessage!
      return { ...base, type: "contact", body: m.displayName ?? "", payload: { vcard: m.vcard ?? null }, media: null }
    }

    case "reactionMessage": {
      const m = content.reactionMessage!
      return {
        ...base,
        type: "reaction",
        body: m.text ?? "",
        payload: { emoji: m.text ?? "", targetMessageId: m.key?.id ?? null },
        media: null,
      }
    }

    // ─── Reponses aux messages interactifs ─────────────────────────
    case "buttonsResponseMessage": {
      const m = content.buttonsResponseMessage!
      return reply(base, m.selectedButtonId, m.selectedDisplayText)
    }
    case "templateButtonReplyMessage": {
      const m = content.templateButtonReplyMessage!
      return reply(base, m.selectedId, m.selectedDisplayText)
    }
    case "listResponseMessage": {
      const m = content.listResponseMessage!
      return reply(base, m.singleSelectReply?.selectedRowId, m.title)
    }
    case "interactiveResponseMessage": {
      const m = content.interactiveResponseMessage!
      let id: string | null = null
      let params: Record<string, unknown> | null = null
      const json = m.nativeFlowResponseMessage?.paramsJson
      if (json) {
        try {
          params = JSON.parse(json)
          id = (params?.id as string) ?? null
        } catch {
          /* paramsJson invalide : ignore */
        }
      }
      return { ...reply(base, id, m.body?.text), payload: { selectedButtonId: id, params } }
    }
  }

  return { ...base, type: "unknown", body: "", payload: { contentType }, media: null }
}

function reply(
  base: Omit<ParsedIncoming, "type" | "body" | "payload" | "media">,
  id: string | null | undefined,
  text: string | null | undefined,
): ParsedIncoming {
  return {
    ...base,
    type: "interactive_reply",
    body: text ?? id ?? "",
    payload: { selectedButtonId: id ?? null, selectedText: text ?? null },
    media: null,
  }
}
