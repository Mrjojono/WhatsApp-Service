/**
 * Envoi d'un message a boutons. WhatsApp restreint ces formats : on tente
 * nativeFlow, puis l'ancien buttonsMessage, puis un texte avec les choix numerotes.
 */
import { generateWAMessageFromContent, isJidGroup, type BinaryNode, type WASocket } from "baileys"
import { errorMessage } from "../../common/errors.js"
import { logger } from "../../infra/logger.js"
import { buildInteractive, buildLegacyButtons, buildTextFallback, type ButtonDef } from "./outgoing.js"

const log = logger.child({ module: "sessions" })

export type InteractiveMode = "native_flow" | "legacy_buttons" | "text"

export interface InteractiveResult {
  externalId: string | null
  mode: InteractiveMode
}

/** Noeuds supplementaires exiges par WhatsApp pour un message nativeFlow. */
function nativeFlowNodes(jid: string): BinaryNode[] {
  const biz: BinaryNode = {
    tag: "biz",
    attrs: { actual_actors: "2", host_storage: "2", privacy_mode_ts: "0" },
    content: [
      { tag: "interactive", attrs: { type: "native_flow", v: "1" }, content: [{ tag: "native_flow", attrs: { v: "9", name: "mixed" } }] },
      { tag: "quality_control", attrs: { source_type: "third_party" } },
    ],
  }
  return isJidGroup(jid) ? [biz] : [{ tag: "bot", attrs: { biz_bot: "1" } }, biz]
}

export async function sendInteractive(
  sock: WASocket,
  jid: string,
  text: string,
  footer: string | undefined,
  buttons: ButtonDef[],
): Promise<InteractiveResult> {
  const userJid = sock.user?.id ?? jid

  try {
    const message = generateWAMessageFromContent(jid, buildInteractive(text, footer, buttons), { userJid })
    await sock.relayMessage(jid, message.message!, { messageId: message.key.id!, additionalNodes: nativeFlowNodes(jid) })
    return { externalId: message.key.id ?? null, mode: "native_flow" }
  } catch (err) {
    log.warn({ jid, err: errorMessage(err) }, "nativeFlow refuse, essai du format legacy")
  }

  const legacy = buildLegacyButtons(text, footer, buttons)
  if (legacy) {
    try {
      const message = generateWAMessageFromContent(jid, legacy, { userJid })
      await sock.relayMessage(jid, message.message!, { messageId: message.key.id! })
      return { externalId: message.key.id ?? null, mode: "legacy_buttons" }
    } catch (err) {
      log.warn({ jid, err: errorMessage(err) }, "buttonsMessage refuse, repli sur texte")
    }
  }

  const res = await sock.sendMessage(jid, { text: buildTextFallback(text, footer, buttons) })
  return { externalId: res?.key?.id ?? null, mode: "text" }
}
