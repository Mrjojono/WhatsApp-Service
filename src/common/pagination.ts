/**
 * Pagination par page : schema de query, conversion en skip/take Prisma, metadonnees de reponse.
 */
import { z } from "zod"
import { WithMeta } from "./http.js"

export interface PageParams {
  page: number
  limit: number
}

export interface Page<T> {
  items: T[]
  total: number
}

/** Champs `page` et `limit` d'une query string. */
export const pageFields = (maxLimit = 200, defaultLimit = 50) => ({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(maxLimit).default(defaultLimit),
})

/** Arguments Prisma `skip` / `take` pour une page. */
export const toSkipTake = ({ page, limit }: PageParams) => ({ skip: (page - 1) * limit, take: limit })

/** Liste paginee : meta = { page, limit, total, totalPages } */
export const paginated = <T>(result: Page<T>, { page, limit }: PageParams) =>
  new WithMeta(result.items, { page, limit, total: result.total, totalPages: Math.max(1, Math.ceil(result.total / limit)) })
