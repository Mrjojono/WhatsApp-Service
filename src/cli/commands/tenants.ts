/** Commandes : Tenants (admin). */
import { program, client, out } from "../context.js"
import { c, ok, status, table } from "../format.js"

const tenants = program.command("tenants").description("Tenants (cle admin requise)")

tenants
  .command("ls")
  .description("Lister les tenants")
  .action(async () => {
    out(await client().get("/api/admin/tenants"), (rows: any[]) =>
      table(
        rows.map((t) => ({
          id: t.id,
          name: t.isSystem ? c.dim(t.name) : t.name,
          status: status(t.status),
          sessions: t.counts.sessions,
          messages: t.counts.messages,
          cles: t.counts.apiKeys,
          "max sessions": t.maxSessions ?? c.dim("defaut"),
        })),
      ),
    )
  })

tenants
  .command("create <name>")
  .description("Creer un tenant (+ --with-key pour creer sa premiere cle)")
  .option("--max-sessions <n>", "Limite de sessions")
  .option("--with-key", "Creer aussi une cle API")
  .action(async (name: string, o: { maxSessions?: string; withKey?: boolean }) => {
    const cl = client()
    const tenant = await cl.post("/api/admin/tenants", { name, maxSessions: o.maxSessions ? Number(o.maxSessions) : undefined })
    const key = o.withKey ? await cl.post("/api/admin/api-keys", { tenantId: tenant.id, label: "Default" }) : null
    out({ tenant, apiKey: key?.secret }, () => {
      ok(`Tenant ${c.bold(tenant.name)} cree (${tenant.id})`)
      if (key) console.log(`Cle API : ${c.bold(key.secret)}\n${c.yellow(key.warning)}`)
    })
  })

for (const [cmd, st] of [
  ["suspend", "suspended"],
  ["activate", "active"],
] as const) {
  tenants
    .command(`${cmd} <id>`)
    .description(cmd === "suspend" ? "Suspendre (arrete ses sessions)" : "Reactiver")
    .action(async (id: string) => {
      const tenant = await client().patch(`/api/admin/tenants/${id}`, { status: st })
      ok(`${tenant.name} : ${status(tenant.status)}`)
    })
}

tenants
  .command("rm <id>")
  .description("Supprimer un tenant et toutes ses donnees")
  .requiredOption("--yes", "Confirmer la suppression")
  .action(async (id: string) => {
    await client().del(`/api/admin/tenants/${id}`)
    ok("Tenant supprime")
  })
