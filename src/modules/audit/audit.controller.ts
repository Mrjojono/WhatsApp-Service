import type { Req } from "../../common/http.js"
import { paginated } from "../../common/pagination.js"
import type { adminListAuditSchema, listAuditSchema } from "./audit.schemas.js"
import { auditService } from "./audit.service.js"

export const auditController = {
  async list(request: Req<typeof listAuditSchema>) {
    const { action, ...page } = request.query
    return paginated(await auditService.list({ tenantId: request.auth.tenantId, action }, page), page)
  },

  async adminList(request: Req<typeof adminListAuditSchema>) {
    const { action, tenantId, ...page } = request.query
    return paginated(await auditService.list({ tenantId, action }, page), page)
  },
}
