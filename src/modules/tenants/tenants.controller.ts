import type { FastifyReply } from "fastify"
import { deleted, type Req } from "../../common/http.js"
import { audit } from "../audit/audit.context.js"
import type { createTenantSchema, deleteTenantSchema, getTenantSchema, updateTenantSchema } from "./tenants.schemas.js"
import { tenantsService } from "./tenants.service.js"

const STATUS_ACTIONS = { suspended: "tenant.suspend", active: "tenant.activate" } as const

export const tenantsController = {
  list: () => tenantsService.list(),

  get: (request: Req<typeof getTenantSchema>) => tenantsService.get(request.params.id),

  async create(request: Req<typeof createTenantSchema>, reply: FastifyReply) {
    const tenant = await tenantsService.create(request.body)
    await audit(request, { action: "tenant.create", targetType: "tenant", targetId: tenant.id, tenantId: tenant.id, metadata: { name: tenant.name } })
    reply.status(201)
    return tenant
  },

  async update(request: Req<typeof updateTenantSchema>) {
    const tenant = await tenantsService.update(request.params.id, request.body)
    const action = request.body.status ? STATUS_ACTIONS[request.body.status] : "tenant.update"
    await audit(request, { action, targetType: "tenant", targetId: tenant.id, tenantId: tenant.id, metadata: { changes: request.body } })
    return tenant
  },

  async remove(request: Req<typeof deleteTenantSchema>) {
    const tenant = await tenantsService.remove(request.params.id)
    await audit(request, { action: "tenant.delete", targetType: "tenant", targetId: tenant.id, tenantId: null, metadata: { name: tenant.name } })
    return deleted(tenant.id)
  },
}
