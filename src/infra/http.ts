/**
 * Format de reponse de l'API publique.
 *
 *   succes : { success: true, data, meta? }
 *   erreur : { success: false, error: { code, message, requestId, details? } }
 *
 * Les routes retournent la ressource (ou un tableau) ; le hook preSerialization de app.ts
 * l'enveloppe. Pour ajouter des metadonnees (pagination, doublon...) : `withMeta(data, meta)`.
 */
export class WithMeta<T = unknown> {
  constructor(
    readonly data: T,
    readonly meta: Record<string, unknown>,
  ) {}
}

export const withMeta = <T>(data: T, meta: Record<string, unknown>) => new WithMeta(data, meta)

/** Liste paginee : meta = { page, limit, total, totalPages } */
export const paginated = <T>(items: T[], p: { page: number; limit: number; total: number }) =>
  new WithMeta(items, { ...p, totalPages: Math.max(1, Math.ceil(p.total / p.limit)) })

export function envelope(payload: unknown) {
  if (payload instanceof WithMeta) return { success: true, data: payload.data, meta: payload.meta }
  if (payload && typeof payload === "object" && (payload as { success?: unknown }).success === false) return payload
  return { success: true, data: payload ?? null }
}
