import { z } from "zod"
import { badRequest } from "../../infra/errors.js"
import type { OutgoingPayload, OutgoingType } from "../whatsapp/outgoing.js"

export const buttonSchema = z.object({
  type: z.enum(["quick_reply", "cta_url", "cta_call", "cta_copy", "single_select"]).optional(),
  id: z.string().max(256).optional(),
  text: z.string().min(1).max(100),
  url: z.string().url().optional(),
  phoneNumber: z.string().max(32).optional(),
  copyCode: z.string().max(256).optional(),
  sections: z
    .array(
      z.object({
        title: z.string().max(100).optional(),
        rows: z.array(z.object({ id: z.string(), title: z.string().max(100), description: z.string().max(200).optional() })).min(1),
      }),
    )
    .optional(),
})

export const mediaRefSchema = z
  .object({
    mediaId: z.string().optional().describe("ID d'un media uploade via POST /api/v1/media"),
    url: z.string().url().optional().describe("URL publique du fichier"),
    fileName: z.string().max(255).optional(),
    mimeType: z.string().max(100).optional(),
    ptt: z.boolean().optional().describe("Audio : envoyer comme note vocale"),
  })
  .refine((m) => !!m.mediaId !== !!m.url, { message: "Fournir media.mediaId OU media.url" })

const MEDIA_TYPES = ["image", "video", "audio", "document"] as const

/** Champs de contenu communs a l'envoi simple et a la diffusion. */
export const contentFields = {
  type: z.enum(["text", "location", ...MEDIA_TYPES]).optional().describe("Deduit automatiquement si absent"),
  text: z.string().max(4096).optional().describe("Texte (ou legende pour un media)"),
  footer: z.string().max(60).optional(),
  media: mediaRefSchema.optional(),
  mediaUrl: z.string().url().optional().describe("Deprecie : utiliser media.url"),
  location: z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      name: z.string().max(200).optional(),
      address: z.string().max(300).optional(),
    })
    .optional(),
  buttons: z.array(buttonSchema).min(1).max(10).optional(),
  sessionId: z.string().optional().describe("Session a utiliser (sinon : une session connectee du tenant)"),
  scheduledAt: z.coerce.date().optional().describe("Date d'envoi (ISO 8601). Absent = envoi immediat"),
}

export const sendMessageBody = z.object({
  to: z.string().min(3).describe("Numero international (ex: 22890123456) ou JID de groupe (xxx@g.us)"),
  ...contentFields,
  idempotencyKey: z.string().min(1).max(128).optional().describe("Evite les doublons si la requete est rejouee"),
})
export type SendMessageInput = z.infer<typeof sendMessageBody>

export const broadcastBody = z
  .object({
    to: z.array(z.string()).max(1000).optional(),
    contactIds: z.array(z.string()).max(1000).optional(),
    tags: z.array(z.string()).max(20).optional().describe("Envoyer a tous les contacts ayant un de ces tags"),
    ...contentFields,
  })
  .refine((b) => (b.to?.length ?? 0) + (b.contactIds?.length ?? 0) + (b.tags?.length ?? 0) > 0, {
    message: "Au moins un destinataire (to, contactIds ou tags) est requis",
  })
export type BroadcastInput = z.infer<typeof broadcastBody>

export const listMessagesQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  direction: z.enum(["incoming", "outgoing"]).optional(),
  status: z.string().optional().describe("Un ou plusieurs statuts separes par des virgules"),
  chatId: z.string().optional(),
  sessionId: z.string().optional(),
  broadcastId: z.string().optional(),
  type: z.string().optional(),
  q: z.string().max(200).optional().describe("Recherche dans le texte"),
  since: z.coerce.date().optional(),
  until: z.coerce.date().optional(),
})
export type ListMessagesQuery = z.infer<typeof listMessagesQuery>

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
