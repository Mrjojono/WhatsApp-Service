#!/usr/bin/env node
/**
 * wsvc — CLI du WhatsApp Service.
 *   wsvc login --url http://localhost:3000 --key sk_...
 *   wsvc sessions new --name Support        (affiche le QR dans le terminal)
 *   wsvc send 22890123456 "Bonjour"
 *   wsvc tail                               (evenements en direct)
 * Toutes les commandes acceptent --json pour une sortie exploitable par des scripts.
 */
import { existsSync, readFileSync } from "node:fs"
import { Command, Option } from "commander"
import qrcodeTerminal from "qrcode-terminal"
import { ApiError, CONFIG_FILE, Client, clearConfig, resolveConfig, saveConfig } from "./client.js"
import { c, date, kv, ok, status, table, truncate, warn } from "./format.js"

const program = new Command()
  .name("wsvc")
  .description("CLI du WhatsApp Service (API multi-tenant WhatsApp)")
  .version("2.0.0")
  .option("--url <url>", "URL du service (defaut : config, WSVC_URL ou http://localhost:3000)")
  .option("--key <key>", "Cle API (defaut : config ou WSVC_API_KEY)")
  .option("--tenant <id>", "Avec la cle admin : agir au nom de ce tenant")
  .option("--json", "Sortie JSON brute")

type Globals = { url?: string; key?: string; tenant?: string; json?: boolean }
const globals = () => program.opts<Globals>()
const client = () => new Client(resolveConfig(globals()))

/** Affiche en JSON si --json, sinon via la fonction de rendu. */
function out<T>(data: T, render: (d: T) => void) {
  if (globals().json) console.log(JSON.stringify(data, null, 2))
  else render(data)
}

const list = (v: string) => v.split(",").map((s) => s.trim()).filter(Boolean)
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

// ─── Compte ───────────────────────────────────────────────────────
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
    out(me, () => kv({ tenant: me.tenant.name, tenantId: me.tenant.id, admin: me.isAdmin, status: me.tenant.status, url: client().baseUrl }))
  })

program
  .command("status")
  .description("Etat du service et statistiques")
  .option("--days <n>", "Periode", "7")
  .action(async (opts: { days: string }) => {
    const cl = client()
    const ready = await fetch(`${cl.baseUrl}/ready`).then((r) => r.json()).catch((e: Error) => ({ status: e.message }))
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
        sessions: Object.entries(stats.sessionsByStatus).map(([s, n]) => `${n} ${s}`).join(", ") || "0",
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

// ─── Sessions ─────────────────────────────────────────────────────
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

// ─── Envoi ────────────────────────────────────────────────────────
type SendOpts = {
  session?: string
  image?: string
  video?: string
  audio?: string
  doc?: string
  voice?: boolean
  at?: string
  button?: string[]
  footer?: string
  idem?: string
  lat?: string
  lng?: string
}

/** Construit le contenu (envoi simple / diffusion). Les fichiers locaux sont uploades. */
async function buildContent(text: string | undefined, opts: SendOpts) {
  const body: Record<string, unknown> = { text, sessionId: opts.session, footer: opts.footer }
  if (opts.at) {
    const at = new Date(opts.at)
    if (Number.isNaN(at.getTime())) throw new Error(`Date invalide : ${opts.at} (ex: 2026-12-31T09:00)`)
    body.scheduledAt = at.toISOString()
  }
  const mediaOpt = (["image", "video", "audio", "doc"] as const).find((k) => opts[k])
  if (mediaOpt) {
    const src = opts[mediaOpt]!
    body.type = mediaOpt === "doc" ? "document" : mediaOpt
    if (existsSync(src)) {
      const media = await client().upload(src)
      body.media = { mediaId: media.id, fileName: media.fileName, ptt: opts.voice }
    } else body.media = { url: src, ptt: opts.voice }
  }
  if (opts.lat && opts.lng) body.location = { latitude: Number(opts.lat), longitude: Number(opts.lng), name: text }
  if (opts.button?.length) {
    body.buttons = opts.button.map((b) => {
      const [first, ...rest] = b.split(":")
      if (/^https?$/.test(first) || b.startsWith("http")) return { type: "cta_url", text: b, url: b }
      return rest.length ? { id: first, text: rest.join(":") } : { id: first, text: first }
    })
  }
  return body
}

const contentOptions = (cmd: Command) =>
  cmd
    .option("-s, --session <id>", "Session d'envoi")
    .option("--image <url|fichier>", "Envoyer une image (texte = legende)")
    .option("--video <url|fichier>", "Envoyer une video")
    .option("--audio <url|fichier>", "Envoyer un audio")
    .option("--voice", "Audio en note vocale")
    .option("--doc <url|fichier>", "Envoyer un document")
    .option("--lat <lat>", "Localisation : latitude")
    .option("--lng <lng>", "Localisation : longitude")
    .option("-b, --button <id:texte>", "Bouton de reponse (repetable)", (v: string, acc: string[] = []) => [...acc, v])
    .option("--footer <text>", "Pied de message (boutons)")
    .option("--at <date>", "Programmer l'envoi (ex: 2026-12-31T09:00)")

contentOptions(program.command("send <to> [text]").description("Envoyer un message"))
  .option("--idem <key>", "Cle d'idempotence")
  .action(async (to: string, text: string | undefined, opts: SendOpts) => {
    const body = { to, ...(await buildContent(text, opts)), idempotencyKey: opts.idem }
    const { data: message, meta } = await client().raw("POST", "/api/v1/messages", body)
    out(message, (m) => ok(`${meta?.duplicate ? "Deja envoye" : "Message en file"} : ${m.id} (${status(m.status)})`))
  })

contentOptions(program.command("broadcast [text]").description("Diffusion. Variables : {{name}}, {{phone}}"))
  .option("--to <numeros>", "Numeros separes par des virgules", list)
  .option("--tag <tags>", "Contacts ayant ces tags (virgules)", list)
  .option("--file <csv>", "Fichier de numeros (un par ligne ou CSV, 1re colonne... ou 2e si nom,numero)")
  .action(async (text: string | undefined, opts: SendOpts & { to?: string[]; tag?: string[]; file?: string }) => {
    const to = [...(opts.to ?? [])]
    if (opts.file) {
      for (const line of readFileSync(opts.file, "utf8").split(/\r?\n/)) {
        const cols = line.split(/[,;\t]/).map((s) => s.trim())
        const phone = cols.find((x) => /\d{7,}/.test(x.replace(/\D/g, "")))
        if (phone) to.push(phone)
      }
    }
    const res = await client().post("/api/v1/messages/broadcast", { ...(await buildContent(text, opts)), to, tags: opts.tag })
    out(res, (r) => {
      ok(`Diffusion ${r.broadcastId} : ${r.total} destinataire(s), ${status(r.status)}`)
      if (r.invalid?.length) warn(`Ignores (numeros invalides) : ${r.invalid.join(", ")}`)
    })
  })

// ─── Messages ─────────────────────────────────────────────────────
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

// ─── Conversations ────────────────────────────────────────────────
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

// ─── Contacts ─────────────────────────────────────────────────────
const contacts = program.command("contacts").description("Carnet de contacts")

contacts
  .command("ls")
  .description("Lister / rechercher")
  .option("-q, --query <q>", "Recherche")
  .option("-t, --tag <tag>", "Filtrer par tag")
  .option("-l, --limit <n>", "Nombre", "100")
  .action(async (o: { query?: string; tag?: string; limit: string }) => {
    out(await client().get("/api/v1/contacts", { q: o.query, tag: o.tag, limit: o.limit }), (rows: any[]) => table(rows.map((r) => ({ id: r.id, name: r.name, phone: r.phone, tags: r.tags.join(", ") }))))
  })

contacts
  .command("add <name> <phone>")
  .description("Ajouter / mettre a jour un contact")
  .option("-t, --tags <tags>", "Tags (virgules)", list)
  .action(async (name: string, phone: string, o: { tags?: string[] }) => {
    out(await client().post("/api/v1/contacts", { name, phone, tags: o.tags }), (ct) => ok(`${ct.name} (${ct.phone})`))
  })

contacts
  .command("rm <id>")
  .description("Supprimer un contact")
  .action(async (id: string) => {
    await client().del(`/api/v1/contacts/${id}`)
    ok("Contact supprime")
  })

contacts
  .command("import <csv>")
  .description("Importer un CSV : nom,numero[,tags separes par |]")
  .action(async (file: string) => {
    const res = await client().post("/api/v1/contacts/import", { csv: readFileSync(file, "utf8") })
    out(res, (r) => {
      ok(`${r.created} cree(s), ${r.updated} mis a jour`)
      for (const e of r.errors) warn(e)
    })
  })

contacts
  .command("tags")
  .description("Tags utilises")
  .action(async () => {
    out(await client().get("/api/v1/contacts/tags"), (rows: any[]) => table(rows))
  })

// ─── Webhooks ─────────────────────────────────────────────────────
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

// ─── Cles API ─────────────────────────────────────────────────────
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

// ─── Tenants (admin) ──────────────────────────────────────────────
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

// ─── Journal d'audit ──────────────────────────────────────────────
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

// ─── Temps reel ───────────────────────────────────────────────────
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
        console.log(`${time} ${c.green("→")} ${d.chatId} ${status(d.status)} ${c.dim(truncate(d.body, 40))}${d.error ? c.red(` ${d.error}`) : ""}`)
      } else if (event.startsWith("session.")) {
        if (event !== "session.status") return // session.status couvre deja tous les changements
        console.log(`${time} ${c.magenta("◆")} session ${d.sessionId} ${status(d.status)}${d.reason ? c.dim(` (${d.reason})`) : ""}`)
      } else console.log(`${time} ${event} ${JSON.stringify(d)}`)
    })
  })

program.parseAsync().catch((err: Error) => {
  if (globals().json && err instanceof ApiError) console.error(JSON.stringify(err.body))
  else console.error(`${c.red("✖")} ${err.message}`)
  process.exit(1)
})
