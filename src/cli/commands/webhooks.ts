/** Commandes : Webhooks. */
import { program, client, out, list } from "../context.js"
import { c, date, ok, status, table, truncate, warn } from "../format.js"

const webhooks = program.command("webhooks").alias("wh").description("Webhooks")

webhooks
  .command("ls")
  .description("Lister les webhooks")
  .action(async () => {
    out(await client().get("/api/v1/webhooks"), (r: any[]) =>
      table(
        r.map((w) => ({
          id: w.id,
          url: w.url,
          events: w.events.join(","),
          active: w.active ? c.green("oui") : c.dim("non"),
          "24h ok/ko": `${w.last24h.success}/${w.last24h.failed ? c.red(String(w.last24h.failed)) : 0}`,
        })),
      ),
    )
  })

webhooks
  .command("add <url>")
  .description("Creer un webhook")
  .option("-e, --events <events>", "Evenements (virgules) ou *", list, ["message.received"])
  .option("-d, --desc <text>", "Description")
  .action(async (url: string, o: { events: string[]; desc?: string }) => {
    out(await client().post("/api/v1/webhooks", { url, events: o.events, description: o.desc }), (w) => {
      ok(`Webhook ${w.id} cree`)
      console.log(`Secret de signature : ${c.bold(w.secret)}`)
    })
  })

webhooks
  .command("test <id>")
  .description("Envoyer un evenement de test")
  .action(async (id: string) => {
    const r = await client().post(`/api/v1/webhooks/${id}/test`)
    out(r, () => (r.success ? ok(`Livre (HTTP ${r.status}, ${r.durationMs} ms)`) : warn(`Echec : ${r.error}`)))
  })

for (const [cmd, active] of [
  ["enable", true],
  ["disable", false],
] as const) {
  webhooks
    .command(`${cmd} <id>`)
    .description(active ? "Activer" : "Desactiver")
    .action(async (id: string) => {
      await client().patch(`/api/v1/webhooks/${id}`, { active })
      ok(`Webhook ${active ? "active" : "desactive"}`)
    })
}

webhooks
  .command("rotate <id>")
  .description("Regenerer le secret")
  .action(async (id: string) => {
    out(await client().post(`/api/v1/webhooks/${id}/rotate-secret`), (w) => console.log(`Nouveau secret : ${c.bold(w.secret)}`))
  })

webhooks
  .command("rm <id>")
  .description("Supprimer")
  .action(async (id: string) => {
    await client().del(`/api/v1/webhooks/${id}`)
    ok("Webhook supprime")
  })

webhooks
  .command("deliveries <id>")
  .description("Journal des livraisons")
  .option("--failed", "Uniquement les echecs")
  .action(async (id: string, o: { failed?: boolean }) => {
    const deliveries = await client().get(`/api/v1/webhooks/${id}/deliveries`, { status: o.failed ? "failed" : undefined })
    out(deliveries, (rows: any[]) =>
      table(
        rows.map((d) => ({
          id: d.id,
          date: date(d.createdAt),
          evenement: d.event,
          "event id": d.eventId,
          status: status(d.status),
          http: d.responseCode ?? "",
          essais: d.attempts,
          erreur: truncate(d.lastError, 40),
        })),
      ),
    )
  })

webhooks
  .command("redeliver <deliveryId>")
  .description("Relivrer un evenement")
  .action(async (id: string) => {
    await client().post(`/api/v1/webhooks/deliveries/${id}/redeliver`)
    ok("Relivraison programmee")
  })
