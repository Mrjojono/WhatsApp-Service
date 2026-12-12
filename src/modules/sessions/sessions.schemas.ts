import { z } from "zod"
import { idParams, limitQuery } from "../../common/schemas.js"

const pairingPhone = z
  .string()
  .optional()
  .describe("Numero du telephone a lier : un code d'appairage est genere au lieu d'un QR code")

export const createSessionSchema = {
  body: z.object({
    name: z.string().min(1).max(60).optional(),
    pairingPhone,
    connect: z.boolean().default(true).describe("false = creer sans demarrer (etat created)"),
  }),
}
export const sessionIdSchema = { params: idParams }
export const renameSessionSchema = { params: idParams, body: z.object({ name: z.string().min(1).max(60) }) }
export const sessionEventsSchema = { params: idParams, querystring: limitQuery(500, 100) }
export const connectSessionSchema = { params: idParams, body: z.object({ pairingPhone }).optional() }
export const adminSessionActionSchema = {
  params: z.object({ id: z.string(), action: z.enum(["connect", "disconnect", "logout"]) }),
}
