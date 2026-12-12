import type { Req } from "../../common/http.js"
import type { usageSchema } from "./usage.schemas.js"
import { usageService } from "./usage.service.js"

export const usageController = {
  report: (request: Req<typeof usageSchema>) => usageService.report(request.auth.tenantId, request.query.from, request.query.to),
}
