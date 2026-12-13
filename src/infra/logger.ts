import pino from "pino"
import { env } from "../config/env.js"

export const logger = pino({
  level: env.isTest ? "silent" : env.LOG_LEVEL,
  base: undefined,
  transport:
    env.isProd || env.isTest
      ? undefined
      : {
          target: "pino-pretty",
          options: { translateTime: "HH:MM:ss", ignore: "pid,hostname,module", messageFormat: "[{module}] {msg}", colorize: true },
        },
})

type LogArgs = [obj: unknown, msg?: string]

/**
 * Erreurs Baileys attendues, ramenees au niveau debug pour ne pas faire croire a une panne :
 *  - 515 "stream errored out" : WhatsApp demande un redemarrage juste apres l'appairage ;
 *  - "transaction failed" : simple echo d'une erreur deja journalisee par l'appelant ;
 *  - dechiffrement sans session/cle de groupe : courant apres l'appairage, Baileys redemande le message ;
 *  - smax-invalid (479) : refus d'un message, traite par le service (repli texte, statut failed).
 */
const EXPECTED: Array<[message: string, applies: (obj: any) => boolean]> = [
  ["stream errored out", (o) => o?.fullErrorNode?.attrs?.code === "515"],
  ["transaction failed, rolling back", () => true],
  ["failed to decrypt message", (o) => /no session|no senderkey/i.test(String(o?.err?.message ?? ""))],
  ["smax-invalid", () => true],
]

const isExpected = ([obj, msg]: LogArgs) => {
  const text = typeof msg === "string" ? msg : typeof obj === "string" ? obj : ""
  return EXPECTED.some(([message, applies]) => text.startsWith(message) && applies(obj))
}

/** Logger au format attendu par Baileys, qui filtre les erreurs attendues. */
export function quietLogger(base: pino.Logger) {
  const call = (level: pino.Level, args: LogArgs) => (base[level] as (...a: LogArgs) => void).apply(base, args)
  const route =
    (level: "warn" | "error") =>
    (...args: LogArgs) =>
      call(isExpected(args) ? "debug" : level, args)
  return {
    get level() {
      return base.level
    },
    set level(value: string) {
      base.level = value
    },
    child: (bindings: Record<string, unknown>) => quietLogger(base.child(bindings)),
    trace: (...args: LogArgs) => call("trace", args),
    debug: (...args: LogArgs) => call("debug", args),
    info: (...args: LogArgs) => call("info", args),
    warn: route("warn"),
    error: route("error"),
  }
}

/** Logger passe a Baileys (tres bavard : niveau reglable separement). */
export const baileysLogger = quietLogger(logger.child({ module: "baileys" }, { level: env.BAILEYS_LOG_LEVEL }))

/**
 * libsignal (dependance de Baileys) ecrit directement sur console.info/warn
 * ("Closing session", "Opening session"...). On filtre uniquement ces messages.
 */
export function silenceLibsignalNoise() {
  const noisy = ["Closing session", "Session already closed", "Opening session", "Session already open", "Closing open session"]
  const isNoise = (args: unknown[]) => args.some((a) => typeof a === "string" && noisy.some((n) => a.includes(n)))
  for (const method of ["info", "warn", "log"] as const) {
    const original = console[method].bind(console)
    console[method] = (...args: unknown[]) => {
      if (!isNoise(args)) original(...args)
    }
  }
}
