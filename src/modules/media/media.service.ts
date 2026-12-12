/** Medias : fichiers envoyes (upload, URL distante) ou recus (messages entrants). */
import path from "node:path"
import { env } from "../../config/env.js"
import { randomToken } from "../../common/crypto.js"
import { badRequest, notFound, orNotFound } from "../../common/errors.js"
import { fetchLimited } from "../../infra/net.js"
import type { ResolvedMedia } from "../whatsapp/outgoing.js"
import { mediaRepository, type MediaRow } from "./media.repository.js"

export type { MediaRow }
import { verifyMediaSignature } from "./media.signing.js"
import { baseMimeType, mediaStorage } from "./media.storage.js"

export interface MediaRef {
  mediaId?: string
  url?: string
  mimeType?: string
  fileName?: string
}

export const mediaService = {
  async save(tenantId: string, buffer: Buffer, mimeType: string, fileName: string | null, origin: "upload" | "incoming") {
    if (buffer.length === 0) throw badRequest("Fichier vide")
    if (buffer.length > env.MEDIA_MAX_BYTES) throw badRequest(`Fichier trop volumineux (max ${env.MEDIA_MAX_MB} Mo)`)
    const id = `med_${randomToken(12)}`
    const relativePath = await mediaStorage.write(tenantId, id, buffer, mimeType, fileName)
    return mediaRepository.create({ id, tenantId, origin, mimeType: baseMimeType(mimeType), fileName, size: buffer.length, path: relativePath })
  },

  /** Media par id, limite a un tenant si fourni. */
  async get(id: string, tenantId?: string): Promise<MediaRow> {
    const media = await orNotFound(mediaRepository.findById(id), "Media")
    if (tenantId && media.tenantId !== tenantId) throw notFound("Media")
    return media
  },

  /** Media accessible par un lien signe. */
  getSigned(id: string, exp: number, sig: string) {
    if (!verifyMediaSignature(id, exp, sig)) throw notFound("Media")
    return this.get(id)
  },

  open: (media: MediaRow) => mediaStorage.openStream(media.path),

  async remove(id: string, tenantId: string) {
    const media = await this.get(id, tenantId)
    await mediaRepository.delete(id)
    await mediaStorage.remove(media.path)
  },

  /** Contenu d'un media sortant : media uploade (mediaId) ou URL distante. */
  async resolve(tenantId: string, ref: MediaRef): Promise<ResolvedMedia> {
    if (ref.mediaId) {
      const media = await this.get(ref.mediaId, tenantId)
      return { buffer: await mediaStorage.read(media.path), mimeType: ref.mimeType ?? media.mimeType, fileName: ref.fileName ?? media.fileName }
    }
    if (ref.url) {
      const { buffer, mimeType } = await fetchLimited(ref.url, env.MEDIA_MAX_BYTES)
      return { buffer, mimeType: ref.mimeType ?? mimeType, fileName: ref.fileName ?? path.basename(new URL(ref.url).pathname) }
    }
    throw badRequest("media.mediaId ou media.url requis")
  },
}
