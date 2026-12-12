import type { FastifyRequest } from "fastify"
import { forbidden } from "../../common/errors.js"

/** preHandler des routes reservees a l'administrateur. */
export async function requireAdmin(request: FastifyRequest) {
  if (!request.auth?.isAdmin) throw forbidden("Acces reserve a l'administrateur", "ADMIN_ONLY")
}
