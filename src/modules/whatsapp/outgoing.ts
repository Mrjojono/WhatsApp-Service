/**
 * Construction du contenu Baileys a partir d'un message sortant stocke en base.
 * Fonctions pures (testees unitairement) : aucune I/O ici.
 */
import { proto, type AnyMessageContent } from "baileys"

export interface ButtonDef {
  type?: "quick_reply" | "cta_url" | "cta_call" | "cta_copy" | "single_select"
  id?: string
  text: string
  url?: string
  phoneNumber?: string
  copyCode?: string
  sections?: Array<{ title?: string; rows: Array<{ id: string; title: string; description?: string }> }>
}

export type OutgoingType = "text" | "image" | "video" | "audio" | "document" | "location" | "interactive"

export interface OutgoingPayload {
  type: OutgoingType
  text?: string
  footer?: string
  media?: { mediaId?: string; url?: string; fileName?: string; mimeType?: string; ptt?: boolean }
  location?: { latitude: number; longitude: number; name?: string; address?: string }
  buttons?: ButtonDef[]
  /** true si le client a impose la session : pas de bascule vers une autre session */
  pinnedSession?: boolean
  /** Boutons : format finalement utilise (les boutons natifs sont souvent refuses par WhatsApp) */
  deliveredAs?: "native_flow" | "legacy_buttons" | "text"
}

export interface ResolvedMedia {
  buffer: Buffer
  mimeType: string
  fileName?: string | null
}

export function buildContent(p: OutgoingPayload, media?: ResolvedMedia): AnyMessageContent {
  const caption = p.text || undefined
  switch (p.type) {
    case "text":
      return { text: p.text ?? "" }
    case "location":
      return {
        location: {
          degreesLatitude: p.location!.latitude,
          degreesLongitude: p.location!.longitude,
          name: p.location!.name,
          address: p.location!.address,
        },
      }
    case "image":
      return { image: need(media), caption, mimetype: media!.mimeType }
    case "video":
      return { video: need(media), caption, mimetype: media!.mimeType }
    case "audio":
      return { audio: need(media), mimetype: media!.mimeType, ptt: !!p.media?.ptt }
    case "document":
      return {
        document: need(media),
        mimetype: media!.mimeType,
        fileName: p.media?.fileName ?? media!.fileName ?? "document",
        caption,
      }
    case "interactive":
      throw new Error("Les messages interactifs passent par buildInteractive()")
  }
}

function need(media?: ResolvedMedia): Buffer {
  if (!media) throw new Error("Media manquant")
  return media.buffer
}

// ─── Messages interactifs (boutons) ─────────────────────────────────

export function toNativeFlowButton(b: ButtonDef) {
  const text = b.text
  switch (b.type) {
    case "cta_url":
      return { name: "cta_url", buttonParamsJson: JSON.stringify({ display_text: text, url: b.url ?? "" }) }
    case "cta_call":
      return { name: "cta_call", buttonParamsJson: JSON.stringify({ display_text: text, phone_number: b.phoneNumber ?? "" }) }
    case "cta_copy":
      return { name: "cta_copy", buttonParamsJson: JSON.stringify({ display_text: text, copy_code: b.copyCode ?? "" }) }
    case "single_select":
      return { name: "single_select", buttonParamsJson: JSON.stringify({ title: text, sections: b.sections ?? [] }) }
    default:
      return { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: text, id: b.id ?? text }) }
  }
}

export function buildInteractive(text: string, footer: string | undefined, buttons: ButtonDef[]): proto.IMessage {
  return {
    interactiveMessage: proto.Message.InteractiveMessage.create({
      header: proto.Message.InteractiveMessage.Header.create({ title: "", hasMediaAttachment: false }),
      body: proto.Message.InteractiveMessage.Body.create({ text }),
      footer: footer ? proto.Message.InteractiveMessage.Footer.create({ text: footer }) : undefined,
      nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
        messageParamsJson: "{}",
        messageVersion: 1,
        buttons: buttons.map((b) =>
          proto.Message.InteractiveMessage.NativeFlowMessage.NativeFlowButton.create(toNativeFlowButton(b)),
        ),
      }),
    }),
  }
}

/** Ancien format "buttonsMessage" (reponses rapides uniquement). */
export function buildLegacyButtons(text: string, footer: string | undefined, buttons: ButtonDef[]): proto.IMessage | null {
  const quick = buttons.filter((b) => !b.type || b.type === "quick_reply")
  if (quick.length === 0) return null
  return {
    buttonsMessage: proto.Message.ButtonsMessage.create({
      contentText: text,
      footerText: footer ?? "",
      headerType: proto.Message.ButtonsMessage.HeaderType.EMPTY,
      buttons: quick.slice(0, 3).map((b, i) =>
        proto.Message.ButtonsMessage.Button.create({
          buttonId: b.id ?? `btn_${i}`,
          buttonText: proto.Message.ButtonsMessage.Button.ButtonText.create({ displayText: b.text }),
          type: proto.Message.ButtonsMessage.Button.Type.RESPONSE,
        }),
      ),
    }),
  }
}

/** Dernier recours : texte avec les choix numerotes, pour que le destinataire voie les options. */
export function buildTextFallback(text: string, footer: string | undefined, buttons: ButtonDef[]): string {
  const lines = buttons.map((b, i) => {
    if (b.type === "cta_url" && b.url) return `${i + 1}. ${b.text} : ${b.url}`
    if (b.type === "cta_call" && b.phoneNumber) return `${i + 1}. ${b.text} : ${b.phoneNumber}`
    if (b.type === "cta_copy" && b.copyCode) return `${i + 1}. ${b.text} : ${b.copyCode}`
    return `${i + 1}. ${b.text}`
  })
  return [text, "", ...lines, ...(footer ? ["", `_${footer}_`] : [])].join("\n")
}
