/** Commandes : Compte. */
import { program, globals, client, out } from "../context.js"
import { CONFIG_FILE, Client, clearConfig, resolveConfig, saveConfig } from "../client.js"
import { c, kv, ok } from "../format.js"

program
  .command("login")
  .description("Enregistrer l'URL et la cle API (verifiees) dans ~/.config/wsvc")
  .option("--url <url>", "URL du service")
  .option("--key <key>", "Cle API")
  .action(async (opts: { url?: string; key?: string }) => {
    const cfg = resolveConfig({ ...globals(), ...opts })
    if (!cfg.key) throw new Error("Cle requise : wsvc login --key sk_...")
    const me = await new Client(cfg).get("/api/v1/me")
    saveConfig({ url: cfg.url, key: cfg.key, tenantId: globals().tenant })
    ok(`Connecte a ${cfg.url} en tant que ${c.bold(me.tenant.name)}${me.isAdmin ? c.yellow(" (admin)") : ""}`)
    console.log(c.dim(`Configuration : ${CONFIG_FILE}`))
  })

program
  .command("logout")
  .description("Oublier la configuration enregistree")
  .action(() => {
    clearConfig()
    ok("Configuration supprimee")
  })

program
  .command("whoami")
  .description("Tenant et droits de la cle courante")
  .action(async () => {
    const me = await client().get("/api/v1/me")
    out(me, () =>
      kv({ tenant: me.tenant.name, tenantId: me.tenant.id, admin: me.isAdmin, status: me.tenant.status, url: client().baseUrl }),
    )
  })

program
  .command("status")
  .description("Etat du service et statistiques")
  .option("--days <n>", "Periode", "7")
  .action(async (opts: { days: string }) => {
    const cl = client()
    const ready = await fetch(`${cl.baseUrl}/ready`)
      .then((r) => r.json())
      .catch((e: Error) => ({ status: e.message }))
    const stats = await cl.get("/api/v1/stats", { days: opts.days })
    out({ ready, stats }, () => {
      kv({ service: ready.status === "ready" ? c.green("pret") : c.red(String(ready.status)), ...ready.checks })
      console.log()
      const k = stats.kpis
      kv({
        envoyes: k.sent,
        recus: k.received,
        "lus / distribues": `${k.read} / ${k.delivered}`,
        echecs: k.failed ? c.red(String(k.failed)) : 0,
        "taux de reussite": k.successRate === null ? "—" : `${k.successRate} %`,
        "traitement moyen": k.avgProcessingMs === null ? "—" : `${k.avgProcessingMs} ms`,
        sessions:
          Object.entries(stats.sessionsByStatus)
            .map(([s, n]) => `${n} ${s}`)
            .join(", ") || "0",
        "webhooks en echec (24h)": k.failedWebhookDeliveries24h,
      })
      console.log(`\n${c.bold(`Messages (${opts.days} j)`)}`)
      const max = Math.max(1, ...stats.daily.map((d: any) => d.outgoing + d.incoming))
      for (const d of stats.daily) {
        const bar = "█".repeat(Math.round(((d.outgoing + d.incoming) / max) * 30))
        console.log(`${d.date}  ${c.green(bar)} ${c.dim(`↑${d.outgoing} ↓${d.incoming}`)}`)
      }
    })
  })
