import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { z } from "zod"
import { paginated } from "../../infra/http.js"
import { requireAdmin } from "../auth/auth.plugin.js"
import { auditService } from "./audit.service.js"

const query = z.object({
  action: z.string().max(60).optional().describe("Filtre par prefixe d'action (ex: api_key, session.logout)"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(50),
})

const auditRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/api/v1/audit-logs",
    { schema: { tags: ["account"], summary: "Journal d'audit du tenant", querystring: query } },
    async (request) => {
      const { page, limit, action } = request.query
      const res = await auditService.list({ tenantId: request.auth.tenantId, action, page, limit })
      return paginated(res.items, { page, limit, total: res.total })
    },
  )

  app.get(
    "/api/admin/audit-logs",
    {
      preHandler: requireAdmin,
      schema: { tags: ["admin"], summary: "Journal d'audit de la plateforme", querystring: query.extend({ tenantId: z.string().optional() }) },
    },
    async (request) => {
      const { page, limit, action, tenantId } = request.query
      const res = await auditService.list({ tenantId, action, page, limit })
      return paginated(res.items, { page, limit, total: res.total })
    },
  )
}

export default auditRoutes
