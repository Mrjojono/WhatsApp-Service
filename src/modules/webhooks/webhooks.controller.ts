import type { FastifyReply, FastifyRequest } from "fastify"
import { deleted, type Req } from "../../common/http.js"
import { audit } from "../audit/audit.context.js"
import type { createWebhookSchema, deliveriesSchema, updateWebhookSchema, webhookIdSchema } from "./webhooks.schemas.js"
import { webhooksService } from "./webhooks.service.js"

const target = (id: string) => ({ targetType: "webhook", targetId: id })

export const webhooksController = {
  list: (request: FastifyRequest) => webhooksService.list(request.auth.tenantId),

  get: (request: Req<typeof webhookIdSchema>) => webhooksService.get(request.auth.tenantId, request.params.id),

  async create(request: Req<typeof createWebhookSchema>, reply: FastifyReply) {
    const webhook = await webhooksService.create(request.auth.tenantId, request.body)
    await audit(request, { action: "webhook.create", ...target(webhook.id), metadata: { url: webhook.url, events: webhook.events } })
    reply.status(201)
    return webhook
  },

  async update(request: Req<typeof updateWebhookSchema>) {
    const webhook = await webhooksService.update(request.auth.tenantId, request.params.id, request.body)
    await audit(request, { action: "webhook.update", ...target(webhook.id), metadata: { changes: Object.keys(request.body) } })
    return webhook
  },

  async remove(request: Req<typeof webhookIdSchema>) {
    await webhooksService.remove(request.auth.tenantId, request.params.id)
    await audit(request, { action: "webhook.delete", ...target(request.params.id) })
    return deleted(request.params.id)
  },

  async rotateSecret(request: Req<typeof webhookIdSchema>) {
    const webhook = await webhooksService.rotateSecret(request.auth.tenantId, request.params.id)
    await audit(request, { action: "webhook.rotate_secret", ...target(webhook.id) })
    return webhook
  },

  test: (request: Req<typeof webhookIdSchema>) => webhooksService.test(request.auth.tenantId, request.params.id),

  deliveries: (request: Req<typeof deliveriesSchema>) => webhooksService.deliveries(request.auth.tenantId, request.params.id, request.query),

  redeliver: (request: Req<typeof webhookIdSchema>) => webhooksService.redeliver(request.auth.tenantId, request.params.id),
}
