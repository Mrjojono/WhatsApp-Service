import type { Req } from "../../common/http.js"
import type { statsSchema } from "./stats.schemas.js"
import { statsService } from "./stats.service.js"

export const statsController = {
  tenant: (request: Req<typeof statsSchema>) => statsService.compute(request.auth.tenantId, request.query.days),
  platform: (request: Req<typeof statsSchema>) => statsService.platform(request.query.days),
}
