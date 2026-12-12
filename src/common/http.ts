/**
 * Contrat HTTP de l'API publique.
 *
 *   succes : { success: true, data, meta? }
 *   erreur : { success: false, error: { code, message, requestId, details? } }
 *
 * Les controleurs retournent la ressource (ou un tableau) ; le hook preSerialization
 * l'enveloppe. Pour ajouter des metadonnees (pagination, doublon...) : `withMeta(data, meta)`.
 */
import type { FastifyRequest } from "fastify"
import type { z, ZodType } from "zod"

export class WithMeta<T = unknown> {
  constructor(
    readonly data: T,
    readonly meta: Record<string, unknown>,
  ) {}
}

export const withMeta = <T>(data: T, meta: Record<string, unknown>) => new WithMeta(data, meta)

export function envelope(payload: unknown) {
  if (payload instanceof WithMeta) return { success: true, data: payload.data, meta: payload.meta }
  if (payload && typeof payload === "object" && (payload as { success?: unknown }).success === false) return payload
  return { success: true, data: payload ?? null }
}

/** Corps d'erreur normalise. */
export const failure = (requestId: string, code: string, message: string, details?: unknown) => ({
  success: false as const,
  error: { code, message, requestId, ...(details !== undefined ? { details } : {}) },
})

/** Reponse standard d'une suppression. */
export const deleted = (id: string) => ({ id, deleted: true as const })

// ─── Typage des controleurs ─────────────────────────────────────────
// Un controleur declare la forme de sa requete a partir des schemas zod de la route :
//   async create(request: Req<typeof createWebhookSchema>) { request.body.url ... }

type Infer<T> = T extends ZodType ? z.infer<T> : unknown

export interface RouteSchema {
  body?: ZodType
  params?: ZodType
  querystring?: ZodType
  headers?: ZodType
}

export type Req<S extends RouteSchema = RouteSchema> = FastifyRequest<{
  Body: Infer<S["body"]>
  Params: Infer<S["params"]>
  Querystring: Infer<S["querystring"]>
  Headers: Infer<S["headers"]>
}>

/** Premiere valeur d'un en-tete HTTP (string | string[] | undefined). */
export const headerValue = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) || undefined
