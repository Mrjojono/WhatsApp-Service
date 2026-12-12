/** Commandes : Journal d'audit. */
import { program, client, out } from "../context.js"
import { c, date, kv, table } from "../format.js"

program
  .command("audit")
  .description("Journal d'audit (actions sensibles)")
  .option("--all", "Toute la plateforme (admin)")
  .option("-a, --action <prefixe>", "Filtrer par action (ex: api_key, session.logout)")
  .option("-l, --limit <n>", "Nombre", "30")
  .action(async (o: { all?: boolean; action?: string; limit: string }) => {
    const rows = await client().get(o.all ? "/api/admin/audit-logs" : "/api/v1/audit-logs", { action: o.action, limit: o.limit })
    out(rows, (r: any[]) =>
      table(
        r.map((a) => ({
          date: date(a.createdAt),
          action: a.action,
          cible: a.targetId ? `${a.targetType}:${a.targetId}` : "",
          ...(o.all ? { tenant: a.tenantName ?? "" } : {}),
          acteur: a.actorType === "admin" ? c.yellow("admin") : (a.actorId ?? a.actorType),
          ip: a.ip ?? "",
        })),
      ),
    )
  })

program
  .command("usage")
  .description("Consommation du mois en cours et limites")
  .action(async () => {
    const u = await client().get("/api/v1/usage")
    out(u, () => {
      kv({
        periode: `${u.period.from.slice(0, 10)} → ${u.period.to.slice(0, 10)}`,
        "messages envoyes": u.totals.messagesSent,
        "messages recus": u.totals.messagesReceived,
        "messages en echec": u.totals.messagesFailed,
        medias: `${u.totals.mediaFiles} (${(u.totals.mediaBytes / 1048576).toFixed(1)} Mo)`,
        sessions: `${u.limits.sessions.used} / ${u.limits.sessions.max}`,
        "requetes / min": u.limits.requestsPerMinute,
      })
    })
  })
