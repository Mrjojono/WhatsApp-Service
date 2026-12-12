/**
 * Erreurs metier. Toute erreur levee par un service avec un statut HTTP est convertie
 * par le gestionnaire global en :
 *   { success: false, error: { code, message, requestId, details? } }
 * Les codes sont en MAJUSCULES_SNAKE et documentes dans l'OpenAPI.
 */
export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message)
    this.name = "AppError"
  }
}

export const badRequest = (message: string, details?: unknown) => new AppError(400, "BAD_REQUEST", message, details)
export const unauthorized = (message = "Authentification requise") => new AppError(401, "UNAUTHORIZED", message)
export const forbidden = (message = "Acces refuse", code = "FORBIDDEN") => new AppError(403, code, message)
export const notFound = (what: string) => new AppError(404, "NOT_FOUND", `${what} introuvable`)
export const conflict = (message: string, details?: unknown, code = "CONFLICT") => new AppError(409, code, message, details)
export const unprocessable = (message: string, code = "UNPROCESSABLE", details?: unknown) =>
  new AppError(422, code, message, details)
export const tooMany = (message: string) => new AppError(429, "LIMIT_REACHED", message)
export const sessionNotConnected = (message: string) => new AppError(409, "SESSION_NOT_CONNECTED", message)

/** Attend une valeur et leve un 404 si elle est absente : `await orNotFound(repo.find(id), "Webhook")`. */
export async function orNotFound<T>(value: Promise<T | null | undefined> | T | null | undefined, what: string): Promise<T> {
  const resolved = await value
  if (resolved === null || resolved === undefined) throw notFound(what)
  return resolved
}

/** Message lisible d'une erreur inconnue. */
export const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err))
