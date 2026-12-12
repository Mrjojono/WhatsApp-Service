import { SYSTEM_TENANT_NAME } from "./tenants.constants.js"
import type { TenantWithCounts } from "./tenants.repository.js"

export const isSystemTenant = (tenant: { name: string }) => tenant.name === SYSTEM_TENANT_NAME

export const toTenantDto = ({ _count, ...tenant }: TenantWithCounts) => ({
  ...tenant,
  isSystem: isSystemTenant(tenant),
  counts: _count,
})
