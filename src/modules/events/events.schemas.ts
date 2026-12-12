import { z } from "zod"

export const eventsSchema = {
  querystring: z.object({ events: z.string().optional().describe("Filtre : liste separee par des virgules") }),
}
