/**
 * Contenu des messages sortants : validation de coherence (champs requis selon le type),
 * construction du payload stocke, variables de diffusion.
 */
import { badRequest } from "../../common/errors.js"
import { asJson, type Prisma } from "../../infra/prisma.js"
import type { OutgoingPayload, OutgoingType } from "../whatsapp/outgoing.js"
import type { SendMessageInput } from "./messages.schemas.js"

type ContentInput = Pick<SendMessageInput, "type" | "text" | "footer" | "media" | "mediaUrl" | "location" | "buttons">

/** Valide la coherence du contenu et le convertit en payload stocke. */
export function toOutgoingPayload(input: ContentInput, pinnedSession: boolean): OutgoingPayload {
  const media = input.media ?? (input.mediaUrl ? { url: input.mediaUrl } : undefined)

  if (input.buttons?.length) {
    if (!input.text) throw badRequest("'text' est requis avec des boutons")
    if (media) throw badRequest("Les boutons ne peuvent pas etre combines avec un media")
    return { type: "interactive", text: input.text, footer: input.footer, buttons: input.buttons, pinnedSession }
  }

  let type: OutgoingType = input.type ?? (input.location ? "location" : media ? "document" : "text")
  if (input.type === "text" && media) type = "document"

  switch (type) {
    case "text":
      if (!input.text) throw badRequest("'text' est requis")
      return { type, text: input.text, pinnedSession }
    case "location":
      if (!input.location) throw badRequest("'location' est requis pour type=location")
      return { type, location: input.location, text: input.text, pinnedSession }
    default:
      if (!media) throw badRequest(`'media' (mediaId ou url) est requis pour type=${type}`)
      return { type, text: input.text, media, pinnedSession }
  }
}

/** Remplace {{name}}, {{phone}} et autres variables dans un texte. */
export function renderTemplate(text: string | undefined, vars: Record<string, string | undefined>): string | undefined {
  if (!text) return text
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key: string) => vars[key] ?? "")
}

/** Ligne d'un message sortant a creer (envoi simple ou diffusion). */
export function outgoingRow(
  tenantId: string,
  sessionId: string,
  chatId: string,
  payload: OutgoingPayload,
  opts: { scheduledAt: Date | null; idempotencyKey?: string; broadcastId?: string },
): Prisma.MessageCreateManyInput {
  return {
    tenantId,
    sessionId,
    direction: "outgoing",
    chatId,
    type: payload.type,
    body: payload.text ?? "",
    payload: asJson(payload),
    mediaId: payload.media?.mediaId,
    status: opts.scheduledAt ? "scheduled" : "queued",
    scheduledAt: opts.scheduledAt,
    idempotencyKey: opts.idempotencyKey,
    broadcastId: opts.broadcastId,
  }
}
