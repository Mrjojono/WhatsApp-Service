import { z } from "zod"
import { idParams } from "../../common/schemas.js"

const createFields = {
  label: z.string().trim().min(1).max(60).default("Default"),
  expiresAt: z.coerce.date().nullable().optional().describe("Date d'expiration (optionnelle)"),
}
const updateBody = z.object({
  label: z.string().trim().min(1).max(60).optional(),
  active: z.boolean().optional().describe("false = revoquer"),
  expiresAt: z.coerce.date().nullable().optional(),
})

export const createApiKeySchema = { body: z.object(createFields) }
export const updateApiKeySchema = { params: idParams, body: updateBody }
export const deleteApiKeySchema = { params: idParams }

export const adminListApiKeysSchema = { querystring: z.object({ tenantId: z.string().optional() }) }
export const adminCreateApiKeySchema = { body: z.object({ tenantId: z.string(), ...createFields }) }
