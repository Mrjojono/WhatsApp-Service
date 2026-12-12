import { z } from "zod"

export const usageSchema = {
  querystring: z.object({
    from: z.coerce.date().optional().describe("Debut (defaut : 1er du mois courant, UTC)"),
    to: z.coerce.date().optional().describe("Fin exclue (defaut : maintenant)"),
  }),
}
