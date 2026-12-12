/** Schemas zod reutilises par plusieurs modules. */
import { z } from "zod"

export const idParams = z.object({ id: z.string().min(1) })

/** Query `limit` seule (listes non paginees). */
export const limitQuery = (maxLimit: number, defaultLimit: number) =>
  z.object({ limit: z.coerce.number().int().min(1).max(maxLimit).default(defaultLimit) })

/** Liste separee par des virgules -> tableau nettoye ("a, b,,c" -> ["a","b","c"]). */
export const splitList = (value?: string) =>
  (value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
