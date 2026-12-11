/**
 * Erreurs metier. Toute erreur levee par un service avec un statut HTTP
 * est convertie en reponse JSON { error, code, details? } par le gestionnaire global.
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

export const badRequest = (message: string, details?: unknown) => new AppError(400, "bad_request", message, details)
export const unauthorized = (message = "Authentification requise") => new AppError(401, "unauthorized", message)
export const forbidden = (message = "Acces refuse") => new AppError(403, "forbidden", message)
export const notFound = (what: string) => new AppError(404, "not_found", `${what} introuvable`)
export const conflict = (message: string, details?: unknown) => new AppError(409, "conflict", message, details)
export const tooMany = (message: string) => new AppError(429, "limit_reached", message)
export const unavailable = (message: string) => new AppError(503, "unavailable", message)
