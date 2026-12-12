import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { mediaController as c } from "./media.controller.js"
import { deleteMediaSchema, getMediaSchema, signedMediaSchema } from "./media.schemas.js"

const tags = ["media"]

const mediaRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/api/v1/media",
    { schema: { tags, summary: "Uploader un fichier (multipart, champ 'file')", consumes: ["multipart/form-data"] } },
    c.upload,
  )
  app.get("/api/v1/media/:id", { schema: { tags, summary: "Telecharger un media", ...getMediaSchema } }, c.download)
  app.delete("/api/v1/media/:id", { schema: { tags, summary: "Supprimer un media", ...deleteMediaSchema } }, c.remove)
  app.get("/media/:id", { schema: { hide: true, ...signedMediaSchema } }, c.downloadSigned)
}

export default mediaRoutes
