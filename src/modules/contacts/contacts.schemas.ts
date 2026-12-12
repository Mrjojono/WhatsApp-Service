import { z } from "zod"
import { pageFields } from "../../common/pagination.js"
import { idParams } from "../../common/schemas.js"

const contactBody = z.object({
  name: z.string().min(1).max(100),
  phone: z.string().min(7).max(32),
  tags: z.array(z.string().max(40)).max(20).optional(),
  notes: z.string().max(1000).nullable().optional(),
})

export const listContactsSchema = {
  querystring: z.object({ q: z.string().max(100).optional(), tag: z.string().max(40).optional(), ...pageFields(500, 100) }),
}
export const searchContactsSchema = { querystring: z.object({ q: z.string().default("") }) }
export const upsertContactSchema = { body: contactBody }
export const importContactsSchema = {
  body: z
    .object({ contacts: z.array(contactBody).max(5000).optional(), csv: z.string().max(2_000_000).optional() })
    .refine((b) => b.contacts || b.csv, { message: "contacts ou csv requis" }),
}
export const updateContactSchema = { params: idParams, body: contactBody.partial() }
export const deleteContactSchema = { params: idParams }
