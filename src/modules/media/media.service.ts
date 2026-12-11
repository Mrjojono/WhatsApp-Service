/**
 * Stockage des medias sur disque (MEDIA_DIR/<tenantId>/<mediaId><ext>).
 * Les liens envoyes dans les webhooks sont signes (HMAC + expiration)
 * pour etre telechargeables sans cle API.
 */
import { createReadStream } from "node:fs"
import { mkdir, rm, stat, writeFile } from "node:fs/promises"
import path from "node:path"
import { env } from "../../config/env.js"
import { hmacSha256, randomToken, safeEqual } from "../../infra/crypto.js"
import { badRequest, notFound } from "../../infra/errors.js"
import { fetchLimited } from "../../infra/net.js"
import { prisma } from "../../infra/prisma.js"
import type { ResolvedMedia } from "../whatsapp/outgoing.js"

const EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "video/mp4": ".mp4",
  "video/3gpp": ".3gp",
  "audio/ogg": ".ogg",
  "audio/mpeg": ".mp3",
  "audio/mp4": ".m4a",
  "audio/aac": ".aac",
  "application/pdf": ".pdf",
}

export function extensionFor(mimeType: string, fileName?: string | null): string {
  const base = mimeType.split(";")[0].trim()
  if (EXT[base]) return EXT[base]
  const fromName = fileName ? path.extname(fileName).toLowerCase() : ""
  return /^\.[a-z0-9]{1,8}$/.test(fromName) ? fromName : ".bin"
}

type MediaRow = { id: string; tenantId: string; mimeType: string; fileName: string | null; size: number; path: string; origin: string; createdAt: Date }

export function serializeMedia(m: MediaRow) {
  return {
    id: m.id,
    mimeType: m.mimeType,
    fileName: m.fileName,
    size: m.size,
    origin: m.origin,
    url: mediaService.signedUrl(m.id),
    createdAt: m.createdAt,
  }
}

export const mediaService = {
  async save(tenantId: string, buffer: Buffer, mimeType: string, fileName: string | null, origin: "upload" | "incoming") {
    if (buffer.length === 0) throw badRequest("Fichier vide")
    if (buffer.length > env.MEDIA_MAX_BYTES) throw badRequest(`Fichier trop volumineux (max ${env.MEDIA_MAX_MB} Mo)`)
    const id = `med_${randomToken(12)}`
    const rel = path.join(tenantId, `${id}${extensionFor(mimeType, fileName)}`)
    const abs = path.join(env.MEDIA_DIR, rel)
    await mkdir(path.dirname(abs), { recursive: true })
    await writeFile(abs, buffer)
    return prisma.media.create({
      data: { id, tenantId, origin, mimeType: mimeType.split(";")[0].trim(), fileName, size: buffer.length, path: rel },
    })
  },

  async get(id: string, tenantId?: string) {
    const media = await prisma.media.findUnique({ where: { id } })
    if (!media || (tenantId && media.tenantId !== tenantId)) throw notFound("Media")
    return media
  },

  async open(media: { path: string }) {
    const abs = path.join(env.MEDIA_DIR, media.path)
    if (!abs.startsWith(env.MEDIA_DIR + path.sep)) throw notFound("Media")
    await stat(abs).catch(() => {
      throw notFound("Fichier media")
    })
    return createReadStream(abs)
  },

  async read(media: { path: string }): Promise<Buffer> {
    const { readFile } = await import("node:fs/promises")
    return readFile(path.join(env.MEDIA_DIR, media.path))
  },

  async remove(id: string, tenantId: string) {
    const media = await this.get(id, tenantId)
    await prisma.media.delete({ where: { id } })
    await rm(path.join(env.MEDIA_DIR, media.path), { force: true })
  },

  /** Resout le media d'un message sortant : media uploade (mediaId) ou URL distante. */
  async resolve(tenantId: string, ref: { mediaId?: string; url?: string; mimeType?: string; fileName?: string }): Promise<ResolvedMedia> {
    if (ref.mediaId) {
      const media = await this.get(ref.mediaId, tenantId)
      return { buffer: await this.read(media), mimeType: ref.mimeType ?? media.mimeType, fileName: ref.fileName ?? media.fileName }
    }
    if (ref.url) {
      const { buffer, mimeType } = await fetchLimited(ref.url, env.MEDIA_MAX_BYTES)
      return { buffer, mimeType: ref.mimeType ?? mimeType, fileName: ref.fileName ?? path.basename(new URL(ref.url).pathname) }
    }
    throw badRequest("media.mediaId ou media.url requis")
  },

  /** URL publique signee (valable `ttlSeconds`) pour telecharger un media sans cle API. */
  signedUrl(id: string, ttlSeconds = 7 * 24 * 3600) {
    const exp = Math.floor(Date.now() / 1000) + ttlSeconds
    const sig = hmacSha256(env.APP_SECRET, `${id}.${exp}`)
    return `${env.PUBLIC_URL}/media/${id}?exp=${exp}&sig=${sig}`
  },

  verifySignature(id: string, exp: number, sig: string) {
    if (!Number.isFinite(exp) || exp < Date.now() / 1000) return false
    return safeEqual(hmacSha256(env.APP_SECRET, `${id}.${exp}`), sig)
  },
}
