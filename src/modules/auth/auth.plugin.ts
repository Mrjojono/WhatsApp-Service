/** Authentifie chaque requete /api/* (en-tetes X-API-Key et X-Tenant-Id). */
import type { FastifyRequest } from "fastify"
import fp from "fastify-plugin"
import { headerValue } from "../../common/http.js"
import { authService } from "./auth.service.js"
import type { AuthContext } from "./auth.types.js"

export default fp(
  async (app) => {
    app.decorateRequest("auth", null as unknown as AuthContext)
    app.addHook("onRequest", async (request: FastifyRequest) => {
      if (!request.url.startsWith("/api/")) return
      request.auth = await authService.authenticate({
        apiKey: headerValue(request.headers["x-api-key"]),
        actingTenantId: headerValue(request.headers["x-tenant-id"]),
      })
    })
  },
  { name: "auth" },
)
