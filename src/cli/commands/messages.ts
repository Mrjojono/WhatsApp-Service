/** Commandes : Messages. */
import { program, client, out } from "../context.js"
import { c, date, kv, ok, status, table, truncate } from "../format.js"

const messages = program.command("messages").alias("m").description("Historique des messages")

const renderMessages = (rows: any[]) =>
  table(
    rows.map((m) => ({
      id: m.id,
      date: date(m.scheduledAt && m.status === "scheduled" ? m.scheduledAt : m.createdAt),
      dir: m.direction === "incoming" ? c.blue("←") : c.green("→"),
      chat: m.chatId,
      type: m.type,
      status: status(m.status),
      text: truncate(m.body || (m.media ? `[${m.media.mimeType}]` : ""), 50),
    })),
  )

messages
  .command("ls")
  .description("Lister les messages")
  .option("--chat <chatId>", "Filtrer par correspondant")
  .option("--status <s>", "Statut(s), ex: failed,queued")
  .option("--in", "Uniquement les entrants")
  .option("--out", "Uniquement les sortants")
  .option("-q, --query <texte>", "Recherche dans le texte")
  .option("--broadcast <id>", "Messages d'une diffusion")
  .option("-l, --limit <n>", "Nombre", "20")
  .option("--page <n>", "Page", "1")
  .action(async (o: any) => {
    const res = await client().raw("GET", "/api/v1/messages", undefined, {
      chatId: o.chat,
      status: o.status,
      direction: o.in ? "incoming" : o.out ? "outgoing" : undefined,
      q: o.query,
      broadcastId: o.broadcast,
      limit: o.limit,
      page: o.page,
    })
    out(res.data, (rows) => {
      renderMessages(rows)
      console.log(c.dim(`\npage ${res.meta?.page}/${res.meta?.totalPages} — ${res.meta?.total} message(s)`))
    })
  })

messages
  .command("scheduled")
  .description("Messages programmes")
  .action(async () => {
    out(await client().get("/api/v1/messages", { status: "scheduled" }), renderMessages)
  })

messages
  .command("show <id>")
  .description("Detail d'un message")
  .action(async (id: string) => {
    out(await client().get(`/api/v1/messages/${id}`), (m) => kv({ ...m, status: status(m.status) }))
  })

for (const [action, desc] of [
  ["cancel", "Annuler un message programme / en file"],
  ["retry", "Relancer un message en echec"],
] as const) {
  messages
    .command(`${action} <id>`)
    .description(desc)
    .action(async (id: string) => {
      out(await client().post(`/api/v1/messages/${id}/${action}`), (m) => ok(`${m.id} : ${status(m.status)}`))
    })
}
