/** Commandes : Sessions. */
import qrcodeTerminal from "qrcode-terminal"
import { program, globals, client, out, sleep } from "../context.js"
import { c, date, kv, ok, status, table, warn } from "../format.js"

const sessions = program.command("sessions").alias("s").description("Sessions WhatsApp")

const renderSessions = (rows: any[]) =>
  table(
    rows.map((s) => ({
      id: s.id,
      name: s.name,
      status: status(s.status),
      phone: s.phoneNumber ?? "",
      ...(s.tenantName ? { tenant: s.tenantName } : {}),
      "connected at": date(s.connectedAt),
      reason: s.status === "connected" ? "" : (s.lastDisconnectReason ?? ""),
    })),
  )

sessions
  .command("ls")
  .description("Lister les sessions")
  .option("--all", "Toutes les sessions (admin)")
  .action(async (opts: { all?: boolean }) => {
    out(await client().get(opts.all ? "/api/admin/sessions" : "/api/v1/sessions"), renderSessions)
  })

/** Suit une session jusqu'a la connexion en affichant QR / code d'appairage. */
async function waitForLink(id: string, timeoutSec: number) {
  const cl = client()
  let lastQr = ""
  let lastCode = ""
  const deadline = Date.now() + timeoutSec * 1000
  while (Date.now() < deadline) {
    const session = await cl.get(`/api/v1/sessions/${id}`)
    if (session.status === "connected") {
      ok(`Session ${c.bold(session.name)} connectee (${session.phoneNumber})`)
      return
    }
    if (session.pairingCode && session.pairingCode !== lastCode) {
      lastCode = session.pairingCode
      console.log(`\nCode d'appairage : ${c.bold(c.green(session.pairingCode))}`)
      console.log(c.dim("WhatsApp > Appareils lies > Lier un appareil > Lier avec un numero de telephone"))
    } else if (session.qrRaw && session.qrRaw !== lastQr) {
      lastQr = session.qrRaw
      console.clear()
      console.log(c.bold("Scannez ce QR code : WhatsApp > Appareils lies > Lier un appareil\n"))
      qrcodeTerminal.generate(session.qrRaw, { small: true })
      console.log(c.dim(`Session ${id} — en attente (Ctrl+C pour quitter, la session continue)`))
    }
    if (["disconnected", "failed"].includes(session.status) && session.desiredState === "stopped") {
      throw new Error(`Session arretee (${session.lastDisconnectReason ?? session.status})`)
    }
    await sleep(2000)
  }
  warn("Delai depasse : la session reste en attente, relancez `wsvc sessions qr " + id + "`")
}

sessions
  .command("new")
  .description("Creer une session et afficher le QR code (ou le code d'appairage)")
  .option("-n, --name <name>", "Nom de la session", "WhatsApp")
  .option("-p, --pair <phone>", "Lier par code d'appairage avec ce numero au lieu du QR")
  .option("--no-wait", "Ne pas attendre la connexion")
  .option("--timeout <sec>", "Attente maximale", "180")
  .action(async (opts: { name: string; pair?: string; wait: boolean; timeout: string }) => {
    const session = await client().post("/api/v1/sessions", { name: opts.name, pairingPhone: opts.pair })
    if (globals().json || !opts.wait) return out(session, (s) => kv({ id: s.id, status: s.status }))
    ok(`Session creee : ${c.bold(session.id)}`)
    await waitForLink(session.id, Number(opts.timeout))
  })

sessions
  .command("qr <id>")
  .description("Afficher le QR code d'une session en attente et attendre la connexion")
  .option("--timeout <sec>", "Attente maximale", "180")
  .action(async (id: string, opts: { timeout: string }) => waitForLink(id, Number(opts.timeout)))

sessions
  .command("show <id>")
  .description("Detail d'une session")
  .action(async (id: string) => {
    const session = await client().get(`/api/v1/sessions/${id}`)
    const { qrCode: _qr, qrRaw: _raw, ...rest } = session
    out(session, () => kv({ ...rest, status: status(session.status) }))
  })

sessions
  .command("history <id>")
  .description("Historique des connexions / deconnexions")
  .option("-l, --limit <n>", "Nombre", "30")
  .action(async (id: string, o: { limit: string }) => {
    const rows = await client().get(`/api/v1/sessions/${id}/events`, { limit: o.limit })
    out(rows, (r: any[]) => table(r.map((e) => ({ date: date(e.createdAt), etat: status(e.status), raison: e.reason ?? "" }))))
  })

for (const [action, desc] of [
  ["connect", "(Re)connecter une session"],
  ["disconnect", "Deconnecter une session (garde la liaison)"],
  ["logout", "Delier l'appareil WhatsApp"],
] as const) {
  sessions
    .command(`${action} <id>`)
    .description(desc)
    .option("-p, --pair <phone>", "(connect) code d'appairage")
    .action(async (id: string, opts: { pair?: string }) => {
      const body = action === "connect" && opts.pair ? { pairingPhone: opts.pair } : {}
      const session = await client().post(`/api/v1/sessions/${id}/${action}`, body)
      out(session, (s) => ok(`${s.name} : ${status(s.status)}`))
      if (action === "connect" && !globals().json && session.status !== "connected") await waitForLink(id, 120)
    })
}

sessions
  .command("rename <id> <name>")
  .description("Renommer une session")
  .action(async (id: string, name: string) => {
    const session = await client().patch(`/api/v1/sessions/${id}`, { name })
    out(session, (s) => ok(`Renommee : ${s.name}`))
  })

sessions
  .command("rm <id>")
  .description("Supprimer une session (delie l'appareil)")
  .action(async (id: string) => {
    await client().del(`/api/v1/sessions/${id}`)
    ok(`Session ${id} supprimee`)
  })
