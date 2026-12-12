import { z } from "zod"
import { idParams } from "../../common/schemas.js"

export const getMediaSchema = { params: idParams }
export const deleteMediaSchema = { params: idParams }
export const signedMediaSchema = { params: idParams, querystring: z.object({ exp: z.coerce.number(), sig: z.string() }) }
