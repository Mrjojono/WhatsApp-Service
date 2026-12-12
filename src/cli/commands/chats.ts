/** Commandes : Conversations. */
import { program, client, out } from "../context.js"
import { c, date, status, table, truncate } from "../format.js"

const chats = program.command("chats").description("Conversations")

chats
  .command("ls")
  .description("Conversations recentes")
  .option("-q, --query <q>", "Recherche (numero, nom)")
  .option("-l, --limit <n>", "Nombre", "20")
  .action(async (o: { query?: string; limit: string }) => {
    out(await client().get("/api/v1/conversations", { q: o.query, limit: o.limit }), (rows: any[]) =>
      table(
        rows.map((r) => ({
          chat: r.chatId,
          name: r.name ?? "",
          "sans reponse": r.unanswered ? c.yellow(String(r.unanswered)) : "",
          dernier: `${r.lastMessage.direction === "incoming" ? "←" : "→"} ${truncate(r.lastMessage.body, 40)}`,
          date: date(r.lastMessage.createdAt),
        })),
      ),
    )
  })

chats
  .command("show <chatId>")
  .description("Afficher une conversation")
  .option("-l, --limit <n>", "Nombre de messages", "30")
  .action(async (chatId: string, o: { limit: string }) => {
    const rows = await client().get(`/api/v1/conversations/${encodeURIComponent(chatId)}/messages`, { limit: o.limit })
    out(rows, (rows: any[]) => {
      for (const m of rows) {
        const who = m.direction === "incoming" ? c.blue(m.pushName ?? m.chatId) : c.green("moi")
        const body = m.body || (m.media ? c.dim(`[${m.type} ${m.media.mimeType}]`) : c.dim(`[${m.type}]`))
        const st = m.direction === "outgoing" ? ` ${status(m.status)}` : ""
        console.log(`${c.dim(date(m.createdAt))} ${who}: ${body}${st}`)
      }
    })
  })
