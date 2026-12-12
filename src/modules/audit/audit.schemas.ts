import { z } from "zod"
import { pageFields } from "../../common/pagination.js"

const listQuery = z.object({
  action: z.string().max(60).optional().describe("Filtre par prefixe d'action (ex: api_key, session.logout)"),
  ...pageFields(200, 50),
})

export const listAuditSchema = { querystring: listQuery }
export const adminListAuditSchema = { querystring: listQuery.extend({ tenantId: z.string().optional() }) }
