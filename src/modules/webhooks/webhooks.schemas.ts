import { z } from "zod"
import { EVENT_TYPES } from "../../infra/events.js"
import { idParams } from "../../common/schemas.js"

export const WEBHOOK_EVENTS = [...EVENT_TYPES, "*"] as const

const events = z.array(z.enum(WEBHOOK_EVENTS)).min(1).describe(`Evenements : ${WEBHOOK_EVENTS.join(", ")}`)

export const createWebhookSchema = {
  body: z.object({
    url: z.string().url(),
    events: events.default(["message.received"]),
    secret: z.string().min(16).max(128).optional(),
    description: z.string().max(200).optional(),
  }),
}
export const updateWebhookSchema = {
  params: idParams,
  body: z.object({
    url: z.string().url().optional(),
    events: events.optional(),
    description: z.string().max(200).nullable().optional(),
    active: z.boolean().optional(),
  }),
}
export const webhookIdSchema = { params: idParams }
export const deliveriesSchema = {
  params: idParams,
  querystring: z.object({
    status: z.enum(["pending", "success", "failed"]).optional(),
    limit: z.coerce.number().int().min(1).max(200).default(50),
  }),
}
