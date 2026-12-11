import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { z } from "zod"
import { badRequest, notFound } from "../../infra/errors.js"
import { mediaService, serializeMedia } from "./media.service.js"

const idParams = z.object({ id: z.string() })

const mediaRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/api/v1/media",
    { schema: { tags: ["media"], summary: "Uploader un fichier (multipart, champ 'file')", consumes: ["multipart/form-data"] } },
    async (request) => {
      const file = await request.file()
      if (!file) throw badRequest("Aucun fichier (champ multipart 'file')")
      const buffer = await file.toBuffer()
      const media = await mediaService.save(request.auth.tenantId, buffer, file.mimetype, file.filename || null, "upload")
      return serializeMedia(media)
    },
  )

  app.get(
    "/api/v1/media/:id",
    { schema: { tags: ["media"], summary: "Telecharger un media", params: idParams } },
    async (request, reply) => {
      const media = await mediaService.get(request.params.id, request.auth.tenantId)
      reply.header("Content-Type", media.mimeType)
      if (media.fileName) reply.header("Content-Disposition", `inline; filename="${encodeURIComponent(media.fileName)}"`)
      return reply.send(await mediaService.open(media))
    },
  )

  app.delete(
    "/api/v1/media/:id",
    { schema: { tags: ["media"], summary: "Supprimer un media", params: idParams } },
    async (request) => {
      await mediaService.remove(request.params.id, request.auth.tenantId)
      return { id: request.params.id, deleted: true }
    },
  )

  // Lien public signe (utilise dans les webhooks)
  app.get(
    "/media/:id",
    {
      schema: {
        hide: true,
        params: idParams,
        querystring: z.object({ exp: z.coerce.number(), sig: z.string() }),
      },
    },
    async (request, reply) => {
      const { id } = request.params
      if (!mediaService.verifySignature(id, request.query.exp, request.query.sig)) throw notFound("Media")
      const media = await mediaService.get(id)
      reply.header("Content-Type", media.mimeType)
      reply.header("Cache-Control", "private, max-age=3600")
      return reply.send(await mediaService.open(media))
    },
  )
}

export default mediaRoutes
