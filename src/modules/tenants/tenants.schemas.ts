import { z } from "zod"
import { idParams } from "../../common/schemas.js"

const name = z.string().trim().min(1).max(100)
const settings = {
  maxSessions: z.number().int().min(0).max(1000).nullable().optional().describe("null = limite globale"),
  storeIncomingMedia: z.boolean().optional(),
}

export const createTenantSchema = { body: z.object({ name, ...settings }) }
export const getTenantSchema = { params: idParams }
export const updateTenantSchema = {
  params: idParams,
  body: z.object({ name: name.optional(), status: z.enum(["active", "suspended"]).optional(), ...settings }),
}
export const deleteTenantSchema = { params: idParams }
