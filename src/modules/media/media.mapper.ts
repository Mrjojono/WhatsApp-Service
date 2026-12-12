import type { MediaRow } from "./media.repository.js"
import { signedMediaUrl } from "./media.signing.js"

export const toMediaDto = (m: MediaRow) => ({
  id: m.id,
  mimeType: m.mimeType,
  fileName: m.fileName,
  size: m.size,
  origin: m.origin,
  url: signedMediaUrl(m.id),
  createdAt: m.createdAt,
})
