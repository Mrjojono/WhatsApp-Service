import { withMeta, type Req } from "../../common/http.js"
import type { listConversationsSchema, threadSchema } from "./conversations.schemas.js"
import { conversationsService } from "./conversations.service.js"

export const conversationsController = {
  list: (request: Req<typeof listConversationsSchema>) => conversationsService.list(request.auth.tenantId, request.query),

  async thread(request: Req<typeof threadSchema>) {
    const { messages, hasMore } = await conversationsService.thread(request.auth.tenantId, request.params.chatId, request.query)
    return withMeta(messages, { hasMore })
  },
}
