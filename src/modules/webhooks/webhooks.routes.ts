import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { webhooksController as c } from "./webhooks.controller.js"
import { createWebhookSchema, deliveriesSchema, updateWebhookSchema, webhookIdSchema } from "./webhooks.schemas.js"

const tags = ["webhooks"]

const webhookRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get("/api/v1/webhooks", { schema: { tags, summary: "Lister les webhooks (avec bilan 24h)" } }, c.list)
  app.post("/api/v1/webhooks", { schema: { tags, summary: "Creer un webhook (le secret de signature est retourne)", ...createWebhookSchema } }, c.create)
  app.get("/api/v1/webhooks/:id", { schema: { tags, summary: "Detail d'un webhook (avec secret)", ...webhookIdSchema } }, c.get)
  app.patch("/api/v1/webhooks/:id", { schema: { tags, summary: "Modifier un webhook (url, evenements, activation)", ...updateWebhookSchema } }, c.update)
  app.delete("/api/v1/webhooks/:id", { schema: { tags, summary: "Supprimer un webhook", ...webhookIdSchema } }, c.remove)
  app.post("/api/v1/webhooks/:id/rotate-secret", { schema: { tags, summary: "Regenerer le secret de signature", ...webhookIdSchema } }, c.rotateSecret)
  app.post("/api/v1/webhooks/:id/test", { schema: { tags, summary: "Envoyer un evenement de test", ...webhookIdSchema } }, c.test)
  app.get("/api/v1/webhooks/:id/deliveries", { schema: { tags, summary: "Journal des livraisons", ...deliveriesSchema } }, c.deliveries)
  app.post("/api/v1/webhooks/deliveries/:id/redeliver", { schema: { tags, summary: "Relivrer un evenement", ...webhookIdSchema } }, c.redeliver)
}

export default webhookRoutes
