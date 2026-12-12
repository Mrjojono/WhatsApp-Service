/**
 * Stockage des fichiers sur disque : MEDIA_DIR/<tenantId>/<mediaId><ext>.
 * Seul ce fichier touche au systeme de fichiers (remplacable par un stockage S3).
 */
import { createReadStream } from "node:fs"
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises"
import path from "node:path"
import { env } from "../../config/env.js"
import { notFound } from "../../common/errors.js"

const EXTENSIONS: Record<string, string> = {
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

/** "image/png; charset=x" -> "image/png" */
export const baseMimeType = (mimeType: string) => mimeType.split(";")[0].trim()

export function extensionFor(mimeType: string, fileName?: string | null): string {
  const known = EXTENSIONS[baseMimeType(mimeType)]
  if (known) return known
  const fromName = fileName ? path.extname(fileName).toLowerCase() : ""
  return /^\.[a-z0-9]{1,8}$/.test(fromName) ? fromName : ".bin"
}

/** Chemin absolu d'un fichier stocke, sans sortir de MEDIA_DIR. */
function absolute(relativePath: string) {
  const abs = path.join(env.MEDIA_DIR, relativePath)
  if (!abs.startsWith(env.MEDIA_DIR + path.sep)) throw notFound("Media")
  return abs
}

export const mediaStorage = {
  /** Ecrit le fichier et retourne son chemin relatif. */
  async write(tenantId: string, id: string, buffer: Buffer, mimeType: string, fileName: string | null) {
    const relativePath = path.join(tenantId, `${id}${extensionFor(mimeType, fileName)}`)
    const abs = absolute(relativePath)
    await mkdir(path.dirname(abs), { recursive: true })
    await writeFile(abs, buffer)
    return relativePath
  },

  async openStream(relativePath: string) {
    const abs = absolute(relativePath)
    await stat(abs).catch(() => {
      throw notFound("Fichier media")
    })
    return createReadStream(abs)
  },

  read(relativePath: string) {
    return readFile(absolute(relativePath))
  },

  remove(relativePath: string) {
    return rm(absolute(relativePath), { force: true })
  },
}
