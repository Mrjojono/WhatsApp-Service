/** Traduction de toute erreur en reponse { success: false, error } avec le bon code HTTP. */
import type { FastifyError } from "fastify"
import fp from "fastify-plugin"
import { hasZodFastifySchemaValidationErrors } from "fastify-type-provider-zod"
import { AppError } from "../common/errors.js"
import { failure } from "../common/http.js"
import { isRecordNotFound, isUniqueViolation } from "../infra/prisma.js"

interface HttpError {
  status: number
  code: string
  message: string
  details?: unknown
}

function toHttpError(err: FastifyError): HttpError | null {
  if (hasZodFastifySchemaValidationErrors(err)) {
    const details = err.validation.map((v) => ({
      path: `${err.validationContext ?? ""}${v.instancePath}`,
      message: v.message,
    }))
    return {
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Requete invalide",
      details,
    }
  }
  if (err instanceof AppError)
    return {
      status: err.status,
      code: err.code,
      message: err.message,
      details: err.details,
    }
  if (isRecordNotFound(err)) return { status: 404, code: "NOT_FOUND", message: "Ressource introuvable" }
  if (isUniqueViolation(err))
    return {
      status: 409,
      code: "CONFLICT",
      message: "Cette ressource existe deja",
    }
  if (err.statusCode && err.statusCode < 500) {
    return {
      status: err.statusCode,
      code: (err.code ?? "ERROR").replace(/^FST_ERR_/, "").toUpperCase(),
      message: err.message,
    }
  }
  return null
}

export const errorHandler = fp(
  async (app) => {
    app.setErrorHandler((err: FastifyError, request, reply) => {
      const known = toHttpError(err)
      if (known) return reply.status(known.status).send(failure(request.id, known.code, known.message, known.details))
      request.log.error({ err, url: request.url, requestId: request.id }, "Erreur interne")
      return reply.status(500).send(failure(request.id, "INTERNAL_ERROR", "Erreur interne du serveur"))
    })
  },
  { name: "errorHandler" },
)
