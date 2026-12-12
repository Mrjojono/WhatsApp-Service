import { z } from "zod"

export const listConversationsSchema = {
  querystring: z.object({
    q: z.string().max(100).optional(),
    limit: z.coerce.number().int().min(1).max(100).default(30),
    offset: z.coerce.number().int().min(0).default(0),
  }),
}

export const threadSchema = {
  params: z.object({ chatId: z.string() }),
  querystring: z.object({
    before: z.coerce.date().optional().describe("Charger les messages anterieurs a cette date"),
    limit: z.coerce.number().int().min(1).max(200).default(50),
  }),
}
