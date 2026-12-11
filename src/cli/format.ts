/** Affichage terminal : tableaux, couleurs, dates. */

const tty = process.stdout.isTTY && !process.env.NO_COLOR
const color = (code: number) => (s: string) => (tty ? `\x1b[${code}m${s}\x1b[0m` : s)

export const c = {
  bold: color(1),
  dim: color(2),
  red: color(31),
  green: color(32),
  yellow: color(33),
  blue: color(34),
  magenta: color(35),
  cyan: color(36),
}

const STATUS_COLORS: Record<string, (s: string) => string> = {
  connected: c.green,
  sent: c.green,
  delivered: c.green,
  read: c.cyan,
  received: c.blue,
  success: c.green,
  active: c.green,
  created: c.dim,
  qr_required: c.yellow,
  connecting: c.yellow,
  reconnecting: c.yellow,
  queued: c.yellow,
  processing: c.yellow,
  scheduled: c.magenta,
  pending: c.yellow,
  failed: c.red,
  suspended: c.red,
  disconnected: c.dim,
  cancelled: c.dim,
}

export const status = (s: string | null | undefined) => (s ? (STATUS_COLORS[s] ?? ((x: string) => x))(s) : "")

export function date(d: string | Date | null | undefined) {
  if (!d) return ""
  const dt = new Date(d)
  return dt.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })
}

export const truncate = (s: string | null | undefined, n: number) => {
  const v = (s ?? "").replace(/\s+/g, " ")
  return v.length > n ? v.slice(0, n - 1) + "…" : v
}

// eslint-disable-next-line no-control-regex
const visible = (s: string) => s.replace(/\x1b\[[0-9;]*m/g, "").length

export function table(rows: Array<Record<string, unknown>>, columns?: string[]) {
  if (rows.length === 0) {
    console.log(c.dim("(aucun resultat)"))
    return
  }
  const cols = columns ?? Object.keys(rows[0])
  const cells = rows.map((r) => cols.map((k) => String(r[k] ?? "")))
  const widths = cols.map((k, i) => Math.max(visible(k), ...cells.map((row) => visible(row[i]))))
  const line = (vals: string[]) => vals.map((v, i) => v + " ".repeat(widths[i] - visible(v))).join("  ")
  console.log(c.bold(line(cols.map((k) => k.toUpperCase()))))
  for (const row of cells) console.log(line(row))
}

export function kv(obj: Record<string, unknown>) {
  const width = Math.max(...Object.keys(obj).map((k) => k.length))
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue
    console.log(`${c.dim(k.padEnd(width))}  ${typeof v === "object" && v !== null ? JSON.stringify(v) : String(v)}`)
  }
}

export const ok = (msg: string) => console.log(`${c.green("✔")} ${msg}`)
export const warn = (msg: string) => console.error(`${c.yellow("!")} ${msg}`)
