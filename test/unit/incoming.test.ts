import type { WAMessage } from "baileys"
import { describe, expect, it } from "vitest"
import { parseIncoming } from "../../src/modules/whatsapp/incoming.js"

const msg = (message: WAMessage["message"], key: Partial<WAMessage["key"]> & Record<string, unknown> = {}): WAMessage =>
  ({
    key: { remoteJid: "22890123456@s.whatsapp.net", id: "ABC123", fromMe: false, ...key },
    message,
    pushName: "Alice",
    messageTimestamp: 1_700_000_000,
  }) as WAMessage

describe("parseIncoming", () => {
  it("texte simple", () => {
    const p = parseIncoming(msg({ conversation: "Bonjour" }))!
    expect(p).toMatchObject({ chatId: "22890123456", type: "text", body: "Bonjour", pushName: "Alice", externalId: "ABC123", isGroup: false })
    expect(p.timestamp.toISOString()).toBe("2023-11-14T22:13:20.000Z")
  })

  it("texte etendu avec citation", () => {
    const p = parseIncoming(msg({ extendedTextMessage: { text: "ok", contextInfo: { stanzaId: "Q1" } } }))!
    expect(p.body).toBe("ok")
    expect(p.payload).toEqual({ quotedMessageId: "Q1" })
  })

  it("image avec legende -> media", () => {
    const p = parseIncoming(msg({ imageMessage: { caption: "photo", mimetype: "image/jpeg", fileLength: 1234 } }))!
    expect(p.type).toBe("image")
    expect(p.body).toBe("photo")
    expect(p.media).toEqual({ kind: "image", mimeType: "image/jpeg", fileName: null, size: 1234 })
  })

  it("document avec nom de fichier", () => {
    const p = parseIncoming(msg({ documentMessage: { fileName: "facture.pdf", mimetype: "application/pdf" } }))!
    expect(p).toMatchObject({ type: "document", body: "facture.pdf" })
    expect(p.media?.fileName).toBe("facture.pdf")
  })

  it("reponse a un bouton (buttonsResponseMessage)", () => {
    const p = parseIncoming(msg({ buttonsResponseMessage: { selectedButtonId: "yes", selectedDisplayText: "Oui" } }))!
    expect(p.type).toBe("interactive_reply")
    expect(p.body).toBe("Oui")
    expect(p.payload).toEqual({ selectedButtonId: "yes", selectedText: "Oui" })
  })

  it("reponse nativeFlow (interactiveResponseMessage)", () => {
    const p = parseIncoming(
      msg({
        interactiveResponseMessage: {
          body: { text: "Plus tard" },
          nativeFlowResponseMessage: { name: "quick_reply", paramsJson: JSON.stringify({ id: "later" }) },
        },
      }),
    )!
    expect(p.payload).toMatchObject({ selectedButtonId: "later" })
    expect(p.body).toBe("Plus tard")
  })

  it("selection dans une liste", () => {
    const p = parseIncoming(msg({ listResponseMessage: { title: "Option B", singleSelectReply: { selectedRowId: "b" } } }))!
    expect(p.payload).toMatchObject({ selectedButtonId: "b" })
  })

  it("localisation", () => {
    const p = parseIncoming(msg({ locationMessage: { degreesLatitude: 6.13, degreesLongitude: 1.22, name: "Lome" } }))!
    expect(p).toMatchObject({ type: "location", body: "Lome", payload: { latitude: 6.13, longitude: 1.22 } })
  })

  it("message de groupe : chatId = JID du groupe, participant = auteur", () => {
    const p = parseIncoming(msg({ conversation: "salut" }, { remoteJid: "12036302@g.us", participant: "22890000000@s.whatsapp.net" }))!
    expect(p).toMatchObject({ chatId: "12036302@g.us", isGroup: true, participant: "22890000000" })
  })

  it("prefere le numero (PN) quand le JID est un LID", () => {
    const p = parseIncoming(msg({ conversation: "x" }, { remoteJid: "1234@lid", remoteJidAlt: "22891111111@s.whatsapp.net" }))!
    expect(p.chatId).toBe("22891111111")
  })

  it("ignore les statuts, newsletters et messages de protocole", () => {
    expect(parseIncoming(msg({ conversation: "x" }, { remoteJid: "status@broadcast" }))).toBeNull()
    expect(parseIncoming(msg({ conversation: "x" }, { remoteJid: "123@newsletter" }))).toBeNull()
    expect(parseIncoming(msg({ protocolMessage: { type: 0 } }))).toBeNull()
    expect(parseIncoming(msg(undefined))).toBeNull()
  })

  it("type inconnu conserve le contentType", () => {
    const p = parseIncoming(msg({ pollCreationMessage: { name: "Sondage" } }))!
    expect(p.type).toBe("unknown")
    expect(p.payload).toEqual({ contentType: "pollCreationMessage" })
  })
})
