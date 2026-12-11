import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { z } from "zod"
import { VALID_EVENTS, webhooksService } from "./webhooks.service.js"

const idParams = z.object({ id: z.string() })
const tags = ["webhooks"]
const events = z.array(z.enum(VALID_EVENTS)).min(1).describe(`Evenements : ${VALID_EVENTS.join(", ")}`)

const webhookRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get("/api/v1/webhooks", { schema: { tags, summary: "Lister les webhooks (avec bilan 24h)" } }, async (request) => ({
    webhooks: await webhooksService.list(request.auth.tenantId),
  }))

  app.post(
    "/api/v1/webhooks",
    {
      schema: {
        tags,
        summary: "Creer un webhook (le secret de signature est retourne)",
        body: z.object({
          url: z.string().url(),
          events: events.default(["message.received"]),
          secret: z.string().min(16).max(128).optional(),
          description: z.string().max(200).optional(),
        }),
      },
    },
    async (request, reply) => {
      reply.status(201)
      return { success: true, webhook: await webhooksService.create(request.auth.tenantId, request.body) }
    },
  )

  app.get(
    "/api/v1/webhooks/:id",
    { schema: { tags, summary: "Detail d'un webhook (avec secret)", params: idParams } },
    async (request) => ({ webhook: await webhooksService.get(request.auth.tenantId, request.params.id) }),
  )

  app.patch(
    "/api/v1/webhooks/:id",
    {
      schema: {
        tags,
        summary: "Modifier un webhook (url, evenements, activation)",
        params: idParams,
        body: z.object({
          url: z.string().url().optional(),
          events: events.optional(),
          description: z.string().max(200).nullable().optional(),
          active: z.boolean().optional(),
        }),
      },
    },
    async (request) => ({ webhook: await webhooksService.update(request.auth.tenantId, request.params.id, request.body) }),
  )

  app.delete(
    "/api/v1/webhooks/:id",
    { schema: { tags, summary: "Supprimer un webhook", params: idParams } },
    async (request) => {
      await webhooksService.remove(request.auth.tenantId, request.params.id)
      return { success: true }
    },
  )

  app.post(
    "/api/v1/webhooks/:id/rotate-secret",
    { schema: { tags, summary: "Regenerer le secret de signature", params: idParams } },
    async (request) => ({ webhook: await webhooksService.rotateSecret(request.auth.tenantId, request.params.id) }),
  )

  app.post(
    "/api/v1/webhooks/:id/test",
    { schema: { tags, summary: "Envoyer un evenement de test", params: idParams } },
    async (request) => webhooksService.test(request.auth.tenantId, request.params.id),
  )

  app.get(
    "/api/v1/webhooks/:id/deliveries",
    {
      schema: {
        tags,
        summary: "Journal des livraisons",
        params: idParams,
        querystring: z.object({
          status: z.enum(["pending", "success", "failed"]).optional(),
          limit: z.coerce.number().int().min(1).max(200).default(50),
        }),
      },
    },
    async (request) => ({
      deliveries: await webhooksService.deliveries(request.auth.tenantId, request.params.id, request.query),
    }),
  )

  app.post(
    "/api/v1/webhooks/deliveries/:id/redeliver",
    { schema: { tags, summary: "Relivrer un evenement", params: idParams } },
    async (request) => webhooksService.redeliver(request.auth.tenantId, request.params.id),
  )
}

export default webhookRoutes
