/** Chargement d'un media authentifie (blob local, libere a la destruction). */
import { api } from "$lib/api"
import type { Media } from "$lib/api/types"

export type PreviewKind = "image" | "video" | "audio" | "file"

export function previewKind(mimeType: string): PreviewKind {
  const k = mimeType.split("/")[0]
  return k === "image" || k === "video" || k === "audio" ? k : "file"
}

export class MediaLoader {
  url = $state<string | null>(null)
  failed = $state(false)

  constructor(private media: Media) {}

  /** Charge l'apercu (images/videos/audio) ; retourne le nettoyage (pour $effect). */
  load() {
    if (previewKind(this.media.mimeType) !== "file") {
      api.media
        .blobUrl(this.media.id)
        .then((u) => (this.url = u))
        .catch(() => (this.failed = true))
    }
    return () => {
      if (this.url) URL.revokeObjectURL(this.url)
    }
  }

  async download() {
    const href = this.url ?? (await api.media.blobUrl(this.media.id))
    const a = document.createElement("a")
    a.href = href
    a.download = this.media.fileName ?? this.media.id
    a.click()
  }
}
