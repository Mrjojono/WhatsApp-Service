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

/** Logger passe a Baileys (tres bavard : niveau reglable separement). */
export const baileysLogger = logger.child({ module: "baileys" }, { level: env.BAILEYS_LOG_LEVEL })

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
