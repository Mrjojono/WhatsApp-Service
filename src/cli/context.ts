/** Contexte partage des commandes : programme, options globales, client HTTP, sortie. */
import { Command } from "commander"
import { Client, resolveConfig } from "./client.js"

export const program = new Command()
  .name("wsvc")
  .description("CLI du WhatsApp Service (API multi-tenant WhatsApp)")
  .version("2.0.0")
  .option("--url <url>", "URL du service (defaut : config, WSVC_URL ou http://localhost:3000)")
  .option("--key <key>", "Cle API (defaut : config ou WSVC_API_KEY)")
  .option("--tenant <id>", "Avec la cle admin : agir au nom de ce tenant")
  .option("--json", "Sortie JSON brute")

type Globals = { url?: string; key?: string; tenant?: string; json?: boolean }
export const globals = () => program.opts<Globals>()
export const client = () => new Client(resolveConfig(globals()))

/** Affiche en JSON si --json, sinon via la fonction de rendu. */
export function out<T>(data: T, render: (d: T) => void) {
  if (globals().json) console.log(JSON.stringify(data, null, 2))
  else render(data)
}

export const list = (v: string) =>
  v
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
