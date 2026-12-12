/** Identifiant de requete, enveloppe des reponses /api et journal des requetes. */
import fp from "fastify-plugin"
import { randomToken } from "../common/crypto.js"
import { envelope } from "../common/http.js"
import { logger } from "../infra/logger.js"

export const httpLog = logger.child({ module: "http" })

export const newRequestId = () => `req_${randomToken(10)}`
const SAFE_REQUEST_ID = /^[\w-]{1,64}$/

const isApi = (url: string) => url.startsWith("/api/")

export const requestContext = fp(
  async (app) => {
    // Identifiant repris de X-Request-Id s'il est sain, sinon genere
    app.addHook("onRequest", async (request, reply) => {
      if (!SAFE_REQUEST_ID.test(request.id)) request.id = newRequestId()
      reply.header("X-Request-Id", request.id)
    })

    app.addHook("preSerialization", async (request, _reply, payload) => (isApi(request.url) ? envelope(payload) : payload))

    app.addHook("onResponse", async (request, reply) => {
      if (!isApi(request.url)) return
      const line = `${request.method} ${request.url.split("?")[0]} ${reply.statusCode} ${reply.elapsedTime.toFixed(0)}ms`
      if (reply.statusCode >= 500) httpLog.error(line)
      else if (reply.statusCode >= 400) httpLog.warn(line)
      else httpLog.debug(line)
    })
  },
  { name: "requestContext" },
)
