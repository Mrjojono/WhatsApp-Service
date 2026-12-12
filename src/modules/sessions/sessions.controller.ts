import type { FastifyReply, FastifyRequest } from "fastify"
import { deleted, type Req } from "../../common/http.js"
import { normalizeOptionalChatId } from "../../common/phone.js"
import { audit } from "../audit/audit.context.js"
import type {
  adminSessionActionSchema,
  connectSessionSchema,
  createSessionSchema,
  renameSessionSchema,
  sessionEventsSchema,
  sessionIdSchema,
} from "./sessions.schemas.js"
import { sessionsService, type SessionAction } from "./sessions.service.js"

/** Execute une action sur une session et l'audite. `tenantId = null` : admin. */
async function act(request: FastifyRequest, tenantId: string | null, id: string, action: SessionAction, pairingPhone?: string) {
  const session = await sessionsService.act(tenantId, id, action, { pairingPhone: normalizeOptionalChatId(pairingPhone) })
  await audit(request, { action: `session.${action}`, targetType: "session", targetId: id, tenantId: session.tenantId })
  return session
}

export const sessionsController = {
  list: (request: FastifyRequest) => sessionsService.list(request.auth.tenantId),

  async create(request: Req<typeof createSessionSchema>, reply: FastifyReply) {
    const { pairingPhone, ...input } = request.body
    const session = await sessionsService.create(request.auth.tenantId, { ...input, pairingPhone: normalizeOptionalChatId(pairingPhone) })
    await audit(request, { action: "session.create", targetType: "session", targetId: session.id, metadata: { name: session.name } })
    reply.status(201)
    return session
  },

  get: (request: Req<typeof sessionIdSchema>) => sessionsService.get(request.auth.tenantId, request.params.id),

  rename: (request: Req<typeof renameSessionSchema>) => sessionsService.rename(request.auth.tenantId, request.params.id, request.body.name),

  qr: (request: Req<typeof sessionIdSchema>) => sessionsService.qr(request.auth.tenantId, request.params.id),

  events: (request: Req<typeof sessionEventsSchema>) =>
    sessionsService.events(request.auth.tenantId, request.params.id, request.query.limit),

  connect: (request: Req<typeof connectSessionSchema>) =>
    act(request, request.auth.tenantId, request.params.id, "connect", request.body?.pairingPhone),

  disconnect: (request: Req<typeof sessionIdSchema>) => act(request, request.auth.tenantId, request.params.id, "disconnect"),

  logout: (request: Req<typeof sessionIdSchema>) => act(request, request.auth.tenantId, request.params.id, "logout"),

  async remove(request: Req<typeof sessionIdSchema>) {
    await sessionsService.remove(request.auth.tenantId, request.params.id)
    await audit(request, { action: "session.delete", targetType: "session", targetId: request.params.id })
    return deleted(request.params.id)
  },

  adminList: () => sessionsService.list(null),

  adminAct: (request: Req<typeof adminSessionActionSchema>) => act(request, null, request.params.id, request.params.action),
}
