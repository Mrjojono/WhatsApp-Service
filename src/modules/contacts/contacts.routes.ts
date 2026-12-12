import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { contactsController as c } from "./contacts.controller.js"
import {
  deleteContactSchema,
  importContactsSchema,
  listContactsSchema,
  searchContactsSchema,
  updateContactSchema,
  upsertContactSchema,
} from "./contacts.schemas.js"

const tags = ["contacts"]

const contactRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get("/api/v1/contacts", { schema: { tags, summary: "Lister / rechercher les contacts", ...listContactsSchema } }, c.list)
  app.get("/api/v1/contacts/search", { schema: { tags, summary: "Recherche rapide (10 resultats)", ...searchContactsSchema } }, c.search)
  app.get("/api/v1/contacts/tags", { schema: { tags, summary: "Tags utilises (avec nombre de contacts)" } }, c.tags)
  app.post("/api/v1/contacts", { schema: { tags, summary: "Creer un contact (met a jour si le numero existe)", ...upsertContactSchema } }, c.upsert)
  app.post(
    "/api/v1/contacts/import",
    { schema: { tags, summary: "Import en masse : JSON { contacts: [...] } ou { csv: 'name,phone,tags' }", ...importContactsSchema } },
    c.import,
  )
  app.patch("/api/v1/contacts/:id", { schema: { tags, summary: "Modifier un contact", ...updateContactSchema } }, c.update)
  app.delete("/api/v1/contacts/:id", { schema: { tags, summary: "Supprimer un contact", ...deleteContactSchema } }, c.remove)
}

export default contactRoutes
