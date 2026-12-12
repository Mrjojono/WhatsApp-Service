#!/usr/bin/env node
/**
 * wsvc — CLI du WhatsApp Service.
 *   wsvc login --url http://localhost:3000 --key sk_...
 *   wsvc sessions new --name Support        (affiche le QR dans le terminal)
 *   wsvc send 22890123456 "Bonjour"
 *   wsvc tail                               (evenements en direct)
 * Toutes les commandes acceptent --json pour une sortie exploitable par des scripts.
 * Une commande par domaine dans commands/ ; chaque fichier s'enregistre sur `program`.
 */
import { ApiError } from "./client.js"
import { globals, program } from "./context.js"
import { c } from "./format.js"
import "./commands/account.js"
import "./commands/sessions.js"
import "./commands/send.js"
import "./commands/messages.js"
import "./commands/chats.js"
import "./commands/contacts.js"
import "./commands/webhooks.js"
import "./commands/keys.js"
import "./commands/tenants.js"
import "./commands/audit.js"
import "./commands/tail.js"

program.parseAsync().catch((err: Error) => {
  if (globals().json && err instanceof ApiError) console.error(JSON.stringify(err.body))
  else console.error(`${c.red("✖")} ${err.message}`)
  process.exit(1)
})
