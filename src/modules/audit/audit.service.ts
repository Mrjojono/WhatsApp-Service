/**
 * Journal d'audit : trace des actions sensibles (creation/revocation de cles, sessions
 * deliees, tenants suspendus, webhooks modifies...). Ne contient jamais de secret ni de
 * contenu de message : seulement qui, quoi, sur quelle ressource, quand et d'ou.
 */
import { errorMessage } from "../../common/errors.js"
import type { PageParams } from "../../common/pagination.js"
import { logger } from "../../infra/logger.js"
import { toAuditDto } from "./audit.mapper.js"
import { auditRepository, type AuditFilter, type AuditRecord } from "./audit.repository.js"

const log = logger.child({ module: "audit" })

export const auditService = {
  /** Enregistre une entree ; un echec d'ecriture est journalise mais ne fait pas echouer l'action. */
  async record(entry: AuditRecord) {
    await auditRepository.create(entry).catch((err) => log.error({ err: errorMessage(err), action: entry.action }, "Echec ecriture audit"))
  },

  async list(filter: AuditFilter, page: PageParams) {
    const result = await auditRepository.findPage(filter, page)
    return { items: result.items.map(toAuditDto), total: result.total }
  },
}
