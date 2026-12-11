import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { z } from "zod"
import { badRequest } from "../../infra/errors.js"
import { paginated } from "../../infra/http.js"
import { audit } from "../audit/audit.service.js"
import { contactsService, parseContactsCsv } from "./contacts.service.js"

const tags = ["contacts"]
const idParams = z.object({ id: z.string() })
const contactBody = z.object({
  name: z.string().min(1).max(100),
  phone: z.string().min(7).max(32),
  tags: z.array(z.string().max(40)).max(20).optional(),
  notes: z.string().max(1000).nullable().optional(),
})

const contactRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/api/v1/contacts",
    {
      schema: {
        tags,
        summary: "Lister / rechercher les contacts",
        querystring: z.object({
          q: z.string().max(100).optional(),
          tag: z.string().max(40).optional(),
          page: z.coerce.number().int().min(1).default(1),
          limit: z.coerce.number().int().min(1).max(500).default(100),
        }),
      },
    },
    async (request) => {
      const res = await contactsService.list(request.auth.tenantId, request.query)
      return paginated(res.items, { page: request.query.page, limit: request.query.limit, total: res.total })
    },
  )

  app.get(
    "/api/v1/contacts/search",
    { schema: { tags, summary: "Recherche rapide (10 resultats)", querystring: z.object({ q: z.string().default("") }) } },
    async (request) => {
      if (!request.query.q) return []
      return (await contactsService.list(request.auth.tenantId, { q: request.query.q, page: 1, limit: 10 })).items
    },
  )

  app.get("/api/v1/contacts/tags", { schema: { tags, summary: "Tags utilises (avec nombre de contacts)" } }, async (request) =>
    contactsService.tags(request.auth.tenantId),
  )

  app.post(
    "/api/v1/contacts",
    { schema: { tags, summary: "Creer un contact (met a jour si le numero existe)", body: contactBody } },
    async (request) => contactsService.upsert(request.auth.tenantId, request.body),
  )

  app.post(
    "/api/v1/contacts/import",
    {
      schema: {
        tags,
        summary: "Import en masse : JSON { contacts: [...] } ou { csv: 'name,phone,tags' }",
        body: z
          .object({ contacts: z.array(contactBody).max(5000).optional(), csv: z.string().max(2_000_000).optional() })
          .refine((b) => b.contacts || b.csv, { message: "contacts ou csv requis" }),
      },
    },
    async (request) => {
      let rows = request.body.contacts ?? []
      let parseErrors: string[] = []
      if (request.body.csv) {
        const parsed = parseContactsCsv(request.body.csv)
        rows = [...rows, ...parsed.rows]
        parseErrors = parsed.errors
      }
      if (rows.length === 0) throw badRequest("Aucun contact valide", { errors: parseErrors })
      const res = await contactsService.import(request.auth.tenantId, rows)
      await audit(request, { action: "contact.import", metadata: { created: res.created, updated: res.updated } })
      return { ...res, errors: [...parseErrors, ...res.errors] }
    },
  )

  app.patch(
    "/api/v1/contacts/:id",
    { schema: { tags, summary: "Modifier un contact", params: idParams, body: contactBody.partial() } },
    async (request) => contactsService.update(request.auth.tenantId, request.params.id, request.body),
  )

  app.delete(
    "/api/v1/contacts/:id",
    { schema: { tags, summary: "Supprimer un contact", params: idParams } },
    async (request) => {
      await contactsService.remove(request.auth.tenantId, request.params.id)
      return { id: request.params.id, deleted: true }
    },
  )
}

export default contactRoutes
