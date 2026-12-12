/** Commandes : Cles API. */
import { program, client, out } from "../context.js"
import { c, date, ok, table } from "../format.js"

const keys = program.command("keys").description("Cles API")

keys
  .command("ls")
  .description("Lister les cles (--all : toutes, admin)")
  .option("--all", "Toutes les cles (admin)")
  .action(async (o: { all?: boolean }) => {
    out(await client().get(o.all ? "/api/admin/api-keys" : "/api/v1/api-keys"), (rows: any[]) =>
      table(
        rows.map((k) => ({
          id: k.id,
          label: k.label,
          prefixe: k.keyPrefix ? `${k.keyPrefix}…` : "",
          ...(o.all ? { tenant: k.tenantName } : {}),
          etat: !k.active ? c.red("revoquee") : k.expired ? c.yellow("expiree") : c.green("active"),
          "derniere utilisation": date(k.lastUsed),
        })),
      ),
    )
  })

keys
  .command("create")
  .description("Creer une cle (affichee une seule fois)")
  .option("-l, --label <label>", "Libelle", "Default")
  .option("--for <tenantId>", "Pour un autre tenant (admin)")
  .option("--expires <date>", "Date d'expiration")
  .action(async (o: { label: string; for?: string; expires?: string }) => {
    const body = { label: o.label, expiresAt: o.expires ? new Date(o.expires).toISOString() : undefined }
    const res = o.for
      ? await client().post("/api/admin/api-keys", { ...body, tenantId: o.for })
      : await client().post("/api/v1/api-keys", body)
    out(res, (r) => {
      ok(`Cle creee (${r.label})`)
      console.log(c.bold(r.secret))
      console.log(c.yellow(r.warning))
    })
  })

keys
  .command("revoke <id>")
  .description("Revoquer une cle")
  .action(async (id: string) => {
    await client().patch(`/api/v1/api-keys/${id}`, { active: false })
    ok("Cle revoquee")
  })

keys
  .command("rm <id>")
  .description("Supprimer une cle")
  .action(async (id: string) => {
    await client().del(`/api/v1/api-keys/${id}`)
    ok("Cle supprimee")
  })
