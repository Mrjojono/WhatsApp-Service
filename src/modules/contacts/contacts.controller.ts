import type { FastifyRequest } from "fastify"
import { deleted, type Req } from "../../common/http.js"
import { paginated } from "../../common/pagination.js"
import { audit } from "../audit/audit.context.js"
import type {
  deleteContactSchema,
  importContactsSchema,
  listContactsSchema,
  searchContactsSchema,
  updateContactSchema,
  upsertContactSchema,
} from "./contacts.schemas.js"
import { contactsService } from "./contacts.service.js"

export const contactsController = {
  async list(request: Req<typeof listContactsSchema>) {
    const { q, tag, ...page } = request.query
    return paginated(await contactsService.list(request.auth.tenantId, { q, tag }, page), page)
  },

  search: (request: Req<typeof searchContactsSchema>) => contactsService.search(request.auth.tenantId, request.query.q),

  tags: (request: FastifyRequest) => contactsService.tags(request.auth.tenantId),

  upsert: (request: Req<typeof upsertContactSchema>) => contactsService.upsert(request.auth.tenantId, request.body),

  async import(request: Req<typeof importContactsSchema>) {
    const result = await contactsService.import(request.auth.tenantId, request.body)
    await audit(request, { action: "contact.import", metadata: { created: result.created, updated: result.updated } })
    return result
  },

  update: (request: Req<typeof updateContactSchema>) => contactsService.update(request.auth.tenantId, request.params.id, request.body),

  async remove(request: Req<typeof deleteContactSchema>) {
    await contactsService.remove(request.auth.tenantId, request.params.id)
    return deleted(request.params.id)
  },
}
