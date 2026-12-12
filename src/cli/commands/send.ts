/** Commandes : Envoi. */
import { existsSync, readFileSync } from "node:fs"
import type { Command } from "commander"
import { program, client, out, list } from "../context.js"
import { ok, status, warn } from "../format.js"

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
