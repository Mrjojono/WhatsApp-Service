/**
 * Configuration centralisee, validee au demarrage.
 * Toute variable d'environnement passe par ici : si une valeur est invalide,
 * le service refuse de demarrer avec un message clair.
 */
import "dotenv/config"
import { createHash } from "node:crypto"
import path from "node:path"
import { z } from "zod"

const bool = (def: boolean) =>
  z
    .enum(["true", "false", "1", "0", "yes", "no"])
    .optional()
    .transform((v) => (v === undefined ? def : ["true", "1", "yes"].includes(v)))

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  HOST: z.string().default("0.0.0.0"),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
  BAILEYS_LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("warn"),

  DATABASE_URL: z.string().min(1, "DATABASE_URL est requis"),
  REDIS_URL: z.string().default("redis://127.0.0.1:6379"),

  ADMIN_KEY: z.string().min(12, "ADMIN_KEY doit faire au moins 12 caracteres"),
  // Secret pour signer les URLs de medias. Derive de ADMIN_KEY si absent (hors production).
  APP_SECRET: z.string().min(16).optional(),
  METRICS_TOKEN: z.string().min(16).optional(),
  // URL publique du service (liens de medias dans les webhooks)
  PUBLIC_URL: z.string().url().optional(),

  // Origines CORS autorisees, separees par des virgules. Vide = meme origine uniquement.
  CORS_ORIGIN: z.string().default(""),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(120),

  MAX_SESSIONS_PER_TENANT: z.coerce.number().int().positive().default(5),
  MAX_SESSIONS_GLOBAL: z.coerce.number().int().positive().default(50),
  // Debit d'envoi global (messages / seconde) pour limiter le risque de bannissement
  SEND_RATE_PER_SECOND: z.coerce.number().positive().default(5),
  SEND_MAX_ATTEMPTS: z.coerce.number().int().min(1).max(20).default(5),

  MEDIA_DIR: z.string().default("./data/media"),
  MEDIA_MAX_MB: z.coerce.number().positive().default(16),

  WEBHOOK_MAX_ATTEMPTS: z.coerce.number().int().min(1).max(20).default(6),
  WEBHOOK_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
  // Autoriser les webhooks vers des IP privees (localhost, LAN). Par defaut : oui hors production.
  ALLOW_PRIVATE_URLS: bool(false),

  FRONTEND_DIR: z.string().default("./frontend/build"),
})

function load() {
  const parsed = schema.safeParse(process.env)
  if (!parsed.success) {
    const lines = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`)
    throw new Error(`Configuration invalide :\n${lines.join("\n")}\nVoir .env.example`)
  }
  const e = parsed.data
  const isProd = e.NODE_ENV === "production"

  if (isProd && !e.APP_SECRET) {
    throw new Error("Configuration invalide : APP_SECRET est requis en production")
  }

  return {
    ...e,
    isProd,
    isTest: e.NODE_ENV === "test",
    APP_SECRET: e.APP_SECRET ?? createHash("sha256").update(`app-secret:${e.ADMIN_KEY}`).digest("hex"),
    PUBLIC_URL: (e.PUBLIC_URL ?? `http://localhost:${e.PORT}`).replace(/\/$/, ""),
    CORS_ORIGINS: e.CORS_ORIGIN.split(",").map((s) => s.trim()).filter(Boolean),
    MEDIA_DIR: path.resolve(e.MEDIA_DIR),
    MEDIA_MAX_BYTES: Math.round(e.MEDIA_MAX_MB * 1024 * 1024),
    FRONTEND_DIR: path.resolve(e.FRONTEND_DIR),
    ALLOW_PRIVATE_URLS: process.env.ALLOW_PRIVATE_URLS === undefined ? !isProd : e.ALLOW_PRIVATE_URLS,
  }
}

export const env = load()
export type Env = typeof env
