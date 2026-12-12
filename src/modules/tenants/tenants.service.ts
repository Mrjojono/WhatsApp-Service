/** Gestion des tenants (clients de la plateforme). */
import { conflict, orNotFound } from "../../common/errors.js"
import { isUniqueViolation } from "../../infra/prisma.js"
import { sessionsService } from "../sessions/sessions.service.js"
import { SYSTEM_TENANT_NAME, type TenantStatus } from "./tenants.constants.js"
import { isSystemTenant, toTenantDto } from "./tenants.mapper.js"
import { tenantsRepository, type TenantData } from "./tenants.repository.js"

export interface TenantInput {
  name?: string
  status?: TenantStatus
  maxSessions?: number | null
  storeIncomingMedia?: boolean
}

let systemTenantId: string | null = null

/** Traduit un conflit d'unicite sur le nom en erreur 409 lisible. */
async function uniqueName<T>(name: string | undefined, write: () => Promise<T>): Promise<T> {
  try {
    return await write()
  } catch (err) {
    if (isUniqueViolation(err)) throw conflict(`Le nom de tenant "${name}" est deja utilise`)
    throw err
  }
}

const clean = (input: TenantInput): TenantData => ({ ...input, name: input.name?.trim() })

export const tenantsService = {
  async list() {
    return (await tenantsRepository.listWithCounts()).map(toTenantDto)
  },

  async get(id: string) {
    return toTenantDto(await orNotFound(tenantsRepository.findWithCounts(id), "Tenant"))
  },

  profile(id: string) {
    return orNotFound(tenantsRepository.findProfile(id), "Tenant")
  },

  async create(input: TenantInput & { name: string }) {
    const tenant = await uniqueName(input.name, () => tenantsRepository.create({ ...clean(input), name: input.name.trim() }))
    return this.get(tenant.id)
  },

  async update(id: string, input: TenantInput) {
    const current = await orNotFound(tenantsRepository.findById(id), "Tenant")
    if (isSystemTenant(current) && (input.name || input.status === "suspended")) {
      throw conflict("Le tenant systeme ne peut pas etre renomme ni suspendu")
    }
    await uniqueName(input.name, () => tenantsRepository.update(id, clean(input)))
    // Suspension : les sessions sont arretees (relance manuelle apres reactivation)
    if (input.status === "suspended" && current.status !== "suspended") await sessionsService.stopAllForTenant(id)
    return this.get(id)
  },

  /** Supprime le tenant et toutes ses donnees (les appareils WhatsApp sont delies). */
  async remove(id: string) {
    const tenant = await orNotFound(tenantsRepository.findById(id), "Tenant")
    if (isSystemTenant(tenant)) throw conflict("Le tenant systeme ne peut pas etre supprime")
    await sessionsService.removeAllForTenant(id)
    await tenantsRepository.delete(id)
    return tenant
  },

  /** Tenant systeme utilise par la cle admin (cree au premier appel, puis mis en cache). */
  async systemTenantId() {
    systemTenantId ??= (await tenantsRepository.upsertByName(SYSTEM_TENANT_NAME)).id
    return systemTenantId
  },

  exists(id: string) {
    return tenantsRepository.exists(id)
  },

  countCustomers() {
    return tenantsRepository.countCustomers()
  },
}
