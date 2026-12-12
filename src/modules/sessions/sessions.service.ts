/**
 * Sessions WhatsApp : creation, connexion, deconnexion, suppression.
 * `tenantId = null` = acces administrateur (toutes les sessions).
 */
import { randomToken } from "../../common/crypto.js"
import { badRequest, forbidden, orNotFound } from "../../common/errors.js"
import { tenantsRepository } from "../tenants/tenants.repository.js"
import { sessionManager } from "../whatsapp/session-manager.js"
import { toQrDto, toSessionDto } from "./sessions.mapper.js"
import { sessionsRepository, type SessionRow } from "./sessions.repository.js"

export type SessionAction = "connect" | "disconnect" | "logout"

export interface CreateSessionInput {
  name?: string
  pairingPhone?: string
  /** Identifiant impose (CLI / compatibilite) */
  id?: string
  /** false = creer sans demarrer */
  connect?: boolean
}

const load = (tenantId: string | null, id: string) => orNotFound(sessionsRepository.findScoped(tenantId, id), "Session")

const assertActive = (tenant: { status: string }) => {
  if (tenant.status !== "active") throw forbidden("Tenant suspendu", "TENANT_SUSPENDED")
}

const dto = (s: SessionRow, withQr = true) => toSessionDto(s, { running: sessionManager.isRunning(s.id), withQr })

export const sessionsService = {
  async list(tenantId: string | null) {
    return (await sessionsRepository.list(tenantId)).map((s) => dto(s, false))
  },

  async get(tenantId: string | null, id: string) {
    return dto(await load(tenantId, id))
  },

  async create(tenantId: string, input: CreateSessionInput) {
    const tenant = await orNotFound(tenantsRepository.findSettings(tenantId), "Tenant")
    assertActive(tenant)
    await sessionManager.assertCapacity(tenantId, tenant.maxSessions)

    if (input.id) {
      const existing = await sessionsRepository.findOwner(input.id)
      if (existing && existing.tenantId !== tenantId) throw badRequest("Cet identifiant de session est deja utilise")
      if (existing) return this.connect(tenantId, input.id, input)
    }

    const id = input.id ?? `ws_${randomToken(10)}`
    await sessionsRepository.create({ id, tenantId, name: input.name ?? "WhatsApp" })
    if (input.connect !== false) await sessionManager.start(id, tenantId, { pairingPhone: input.pairingPhone })
    return this.get(tenantId, id)
  },

  async connect(tenantId: string | null, id: string, opts: { pairingPhone?: string } = {}) {
    const session = await load(tenantId, id)
    assertActive(session.tenant)
    if (!sessionManager.isRunning(id)) {
      await sessionManager.assertCapacity(session.tenantId, session.tenant.maxSessions)
      await sessionManager.start(id, session.tenantId, opts)
    }
    return this.get(tenantId, id)
  },

  /** Deconnecte (garde la liaison) ou delie l'appareil (logout). */
  async disconnect(tenantId: string | null, id: string, opts: { logout?: boolean } = {}) {
    const session = await load(tenantId, id)
    await sessionManager.stop(id, session.tenantId, opts)
    return this.get(tenantId, id)
  },

  /** connect | disconnect | logout */
  act(tenantId: string | null, id: string, action: SessionAction, opts: { pairingPhone?: string } = {}) {
    if (action === "connect") return this.connect(tenantId, id, opts)
    return this.disconnect(tenantId, id, { logout: action === "logout" })
  },

  async rename(tenantId: string | null, id: string, name: string) {
    await load(tenantId, id)
    await sessionsRepository.update(id, { name })
    return this.get(tenantId, id)
  },

  /** Supprime la session (et delie l'appareil s'il etait lie). */
  async remove(tenantId: string | null, id: string) {
    const session = await load(tenantId, id)
    await sessionManager.stop(id, session.tenantId, { logout: session.creds !== null })
    await sessionsRepository.delete(id)
  },

  async qr(tenantId: string, id: string) {
    return toQrDto(await load(tenantId, id))
  },

  /** Historique des changements d'etat (connexions, deconnexions, QR...). */
  async events(tenantId: string | null, id: string, limit: number) {
    await load(tenantId, id)
    return sessionsRepository.listEvents(id, limit)
  },

  /** Arrete toutes les sessions d'un tenant (suspension). */
  async stopAllForTenant(tenantId: string) {
    for (const { id } of await sessionsRepository.findIdsByTenant(tenantId)) await sessionManager.stop(id, tenantId)
  },

  /** Supprime toutes les sessions d'un tenant (suppression du tenant). */
  async removeAllForTenant(tenantId: string) {
    for (const { id } of await sessionsRepository.findIdsByTenant(tenantId)) await this.remove(tenantId, id)
  },
}
