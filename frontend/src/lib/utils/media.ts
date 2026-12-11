/** Type d'envoi WhatsApp correspondant au type MIME d'un fichier. */
export type MediaKind = "image" | "video" | "audio" | "document"

export function mediaKind(mimeType: string): MediaKind {
  if (mimeType.startsWith("image/")) return "image"
  if (mimeType.startsWith("video/")) return "video"
  if (mimeType.startsWith("audio/")) return "audio"
  return "document"
}
