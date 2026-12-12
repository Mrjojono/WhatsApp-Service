import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { requireAdmin } from "../auth/auth.guards.js"
import { auditController } from "./audit.controller.js"
import { adminListAuditSchema, listAuditSchema } from "./audit.schemas.js"

const auditRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/api/v1/audit-logs",
    { schema: { tags: ["account"], summary: "Journal d'audit du tenant", ...listAuditSchema } },
    auditController.list,
  )
  app.get(
    "/api/admin/audit-logs",
    { preHandler: requireAdmin, schema: { tags: ["admin"], summary: "Journal d'audit de la plateforme", ...adminListAuditSchema } },
    auditController.adminList,
  )
}

export default auditRoutes
