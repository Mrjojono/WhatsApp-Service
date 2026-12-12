/** Commandes : Temps reel. */
import { Option } from "commander"
import { program, globals, client } from "../context.js"
import { c, status, truncate } from "../format.js"

program
  .command("tail")
  .description("Afficher les evenements en direct (messages, sessions)")
  .addOption(new Option("-e, --events <events>", "Filtrer (virgules)"))
  .action(async (o: { events?: string }) => {
    const cl = client()
    if (!globals().json) console.log(c.dim(`Ecoute de ${cl.baseUrl} — Ctrl+C pour quitter`))
    await cl.stream(`/api/v1/events${o.events ? `?events=${encodeURIComponent(o.events)}` : ""}`, (event, evt) => {
      if (event === "ready") return
      if (globals().json) return console.log(JSON.stringify(evt))
      const d = evt.data ?? {}
      const time = c.dim(new Date(evt.createdAt).toLocaleTimeString("fr-FR"))
      if (event === "message.received" || event === "message.reaction") {
        console.log(`${time} ${c.blue("←")} ${c.bold(d.pushName ?? d.chatId)} ${c.dim(d.chatId)}: ${d.body || `[${d.type}]`}`)
      } else if (event.startsWith("message.")) {
        console.log(
          `${time} ${c.green("→")} ${d.chatId} ${status(d.status)} ${c.dim(truncate(d.body, 40))}${d.error ? c.red(` ${d.error}`) : ""}`,
        )
      } else if (event.startsWith("session.")) {
        if (event !== "session.status") return // session.status couvre deja tous les changements
        console.log(`${time} ${c.magenta("◆")} session ${d.sessionId} ${status(d.status)}${d.reason ? c.dim(` (${d.reason})`) : ""}`)
      } else console.log(`${time} ${event} ${JSON.stringify(d)}`)
    })
  })
