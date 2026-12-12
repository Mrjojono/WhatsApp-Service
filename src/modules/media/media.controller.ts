import type { FastifyReply, FastifyRequest } from "fastify"
import { badRequest } from "../../common/errors.js"
import { deleted, type Req } from "../../common/http.js"
import { toMediaDto } from "./media.mapper.js"
import type { MediaRow } from "./media.service.js"
import type { deleteMediaSchema, getMediaSchema, signedMediaSchema } from "./media.schemas.js"
import { mediaService } from "./media.service.js"

/** Envoie le fichier avec ses en-tetes. */
async function sendFile(reply: FastifyReply, media: MediaRow, headers: Record<string, string> = {}) {
  reply.header("Content-Type", media.mimeType)
  if (media.fileName) reply.header("Content-Disposition", `inline; filename="${encodeURIComponent(media.fileName)}"`)
  for (const [name, value] of Object.entries(headers)) reply.header(name, value)
  return reply.send(await mediaService.open(media))
}

export const mediaController = {
  async upload(request: FastifyRequest) {
    const file = await request.file()
    if (!file) throw badRequest("Aucun fichier (champ multipart 'file')")
    const media = await mediaService.save(request.auth.tenantId, await file.toBuffer(), file.mimetype, file.filename || null, "upload")
    return toMediaDto(media)
  },

  async download(request: Req<typeof getMediaSchema>, reply: FastifyReply) {
    return sendFile(reply, await mediaService.get(request.params.id, request.auth.tenantId))
  },

  async remove(request: Req<typeof deleteMediaSchema>) {
    await mediaService.remove(request.params.id, request.auth.tenantId)
    return deleted(request.params.id)
  },

  /** Lien public signe (utilise dans les webhooks). */
  async downloadSigned(request: Req<typeof signedMediaSchema>, reply: FastifyReply) {
    const media = await mediaService.getSigned(request.params.id, request.query.exp, request.query.sig)
    return sendFile(reply, media, { "Cache-Control": "private, max-age=3600" })
  },
}
