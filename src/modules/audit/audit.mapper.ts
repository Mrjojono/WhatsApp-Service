import type { AuditRow } from "./audit.repository.js"

export const toAuditDto = ({ tenant, ...row }: AuditRow) => ({ ...row, tenantName: tenant?.name ?? null })
