import { describe, expect, it } from "vitest"
import { renderTemplate, toOutgoingPayload } from "../../src/modules/messages/messages.schemas.js"
import { buildContent, buildLegacyButtons, buildTextFallback, toNativeFlowButton } from "../../src/modules/whatsapp/outgoing.js"

describe("toOutgoingPayload", () => {
  it("texte", () => {
    expect(toOutgoingPayload({ text: "hi" }, false)).toEqual({ type: "text", text: "hi", pinnedSession: false })
  })

  it("texte requis", () => {
    expect(() => toOutgoingPayload({}, false)).toThrow("'text' est requis")
  })

  it("boutons => interactive (texte requis, pas de media)", () => {
    const p = toOutgoingPayload({ text: "Choix ?", buttons: [{ text: "Oui", id: "y" }] }, true)
    expect(p).toMatchObject({ type: "interactive", pinnedSession: true })
    expect(() => toOutgoingPayload({ buttons: [{ text: "Oui" }] }, false)).toThrow()
    expect(() => toOutgoingPayload({ text: "x", buttons: [{ text: "Oui" }], media: { url: "https://x/y.png" } }, false)).toThrow()
  })

  it("compat mediaUrl + type image", () => {
    const p = toOutgoingPayload({ type: "image", text: "legende", mediaUrl: "https://example.com/a.png" }, false)
    expect(p).toEqual({ type: "image", text: "legende", media: { url: "https://example.com/a.png" }, pinnedSession: false })
  })

  it("media sans type => document ; type media sans media => erreur", () => {
    expect(toOutgoingPayload({ media: { mediaId: "m1" } }, false).type).toBe("document")
    expect(() => toOutgoingPayload({ type: "video" }, false)).toThrow("'media'")
  })

  it("localisation deduite", () => {
    expect(toOutgoingPayload({ location: { latitude: 1, longitude: 2 } }, false).type).toBe("location")
  })
})

describe("renderTemplate", () => {
  it("remplace les variables connues et vide les inconnues", () => {
    expect(renderTemplate("Bonjour {{name}} ({{ phone }}) {{x}}", { name: "Ama", phone: "228" })).toBe("Bonjour Ama (228) ")
    expect(renderTemplate(undefined, {})).toBeUndefined()
  })
})

describe("buildContent", () => {
  const media = { buffer: Buffer.from("abc"), mimeType: "image/png", fileName: "a.png" }

  it("texte, image, document, audio, localisation", () => {
    expect(buildContent({ type: "text", text: "hi" })).toEqual({ text: "hi" })
    expect(buildContent({ type: "image", text: "cap" }, media)).toMatchObject({ image: media.buffer, caption: "cap", mimetype: "image/png" })
    expect(buildContent({ type: "document", media: { fileName: "f.pdf" } }, media)).toMatchObject({ fileName: "f.pdf" })
    expect(buildContent({ type: "audio", media: { ptt: true } }, media)).toMatchObject({ ptt: true })
    expect(buildContent({ type: "location", location: { latitude: 1, longitude: 2, name: "n" } })).toEqual({
      location: { degreesLatitude: 1, degreesLongitude: 2, name: "n", address: undefined },
    })
  })

  it("media manquant => erreur", () => {
    expect(() => buildContent({ type: "image" })).toThrow("Media manquant")
  })
})

describe("boutons", () => {
  it("conversion nativeFlow", () => {
    expect(toNativeFlowButton({ text: "Oui", id: "y" })).toEqual({
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({ display_text: "Oui", id: "y" }),
    })
    expect(JSON.parse(toNativeFlowButton({ type: "cta_url", text: "Site", url: "https://x.y" }).buttonParamsJson)).toEqual({
      display_text: "Site",
      url: "https://x.y",
    })
  })

  it("legacy : uniquement les reponses rapides, max 3", () => {
    const msg = buildLegacyButtons("t", undefined, [
      { text: "a" },
      { text: "b", type: "cta_url", url: "https://x" },
      { text: "c" },
      { text: "d" },
      { text: "e" },
    ])
    expect(msg?.buttonsMessage?.buttons).toHaveLength(3)
    expect(buildLegacyButtons("t", undefined, [{ text: "s", type: "cta_url", url: "https://x" }])).toBeNull()
  })

  it("repli texte : options numerotees", () => {
    expect(buildTextFallback("Choix ?", "pied", [{ text: "Oui" }, { text: "Site", type: "cta_url", url: "https://x" }])).toBe(
      "Choix ?\n\n1. Oui\n2. Site : https://x\n\n_pied_",
    )
  })
})
