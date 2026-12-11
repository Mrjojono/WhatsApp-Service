import { describe, expect, it } from "vitest"
import { hmacSha256, safeEqual } from "../../src/infra/crypto.js"
import { assertPublicUrl, isPrivateIp } from "../../src/infra/net.js"
import { chatIdToJid, jidToChatId, normalizeChatId } from "../../src/infra/phone.js"
import { parseContactsCsv } from "../../src/modules/contacts/contacts.service.js"
import { extensionFor, mediaService } from "../../src/modules/media/media.service.js"
import { buildPayload, sign } from "../../src/modules/webhooks/webhooks.service.js"

describe("numeros", () => {
  it("normalise les formats courants", () => {
    expect(normalizeChatId("+228 90 12 34 56")).toBe("22890123456")
    expect(normalizeChatId("22890123456@s.whatsapp.net")).toBe("22890123456")
    expect(normalizeChatId("120363021234@g.us")).toBe("120363021234@g.us")
  })
  it("rejette les numeros invalides", () => {
    expect(() => normalizeChatId("abc")).toThrow()
    expect(() => normalizeChatId("123")).toThrow()
  })
  it("JID <-> chatId", () => {
    expect(chatIdToJid("228")).toBe("228@s.whatsapp.net")
    expect(chatIdToJid("1@g.us")).toBe("1@g.us")
    expect(jidToChatId("22890:12@s.whatsapp.net")).toBe("22890")
  })
})

describe("protection SSRF", () => {
  it("detecte les IP privees", () => {
    for (const ip of ["127.0.0.1", "10.1.2.3", "192.168.1.1", "172.20.0.1", "169.254.169.254", "::1", "fd00::1", "::ffff:10.0.0.1"]) {
      expect(isPrivateIp(ip), ip).toBe(true)
    }
    for (const ip of ["8.8.8.8", "1.1.1.1", "2606:4700::1111"]) expect(isPrivateIp(ip), ip).toBe(false)
  })
  it("refuse les IP privees si non autorisees", async () => {
    await expect(assertPublicUrl("http://127.0.0.1/x", false)).rejects.toThrow("reseau prive")
    await expect(assertPublicUrl("http://169.254.169.254/latest", false)).rejects.toThrow()
    await expect(assertPublicUrl("ftp://example.com", false)).rejects.toThrow("http(s)")
    await expect(assertPublicUrl("http://127.0.0.1/x", true)).resolves.toBeInstanceOf(URL)
  })
})

describe("crypto & signatures", () => {
  it("safeEqual", () => {
    expect(safeEqual("abc", "abc")).toBe(true)
    expect(safeEqual("abc", "abd")).toBe(false)
    expect(safeEqual("abc", "abcd")).toBe(false)
  })
  it("signature webhook = HMAC SHA-256 du corps", () => {
    expect(sign("secret", "{}")).toBe(`sha256=${hmacSha256("secret", "{}")}`)
  })
  it("payload message.received garde les champs historiques", () => {
    const p = buildPayload(
      { event: "message.received", timestamp: "t", data: { externalId: "X1", payload: { selectedButtonId: "yes" } } },
      "dlv_1",
    )
    expect(p).toMatchObject({ id: "dlv_1", event: "message.received", data: { msgId: "X1", selectedButtonId: "yes" } })
  })
  it("liens medias signes : valides, alteres, expires", () => {
    const url = new URL(mediaService.signedUrl("med_1", 60))
    const exp = Number(url.searchParams.get("exp"))
    const sig = url.searchParams.get("sig")!
    expect(mediaService.verifySignature("med_1", exp, sig)).toBe(true)
    expect(mediaService.verifySignature("med_2", exp, sig)).toBe(false)
    expect(mediaService.verifySignature("med_1", exp + 1, sig)).toBe(false)
    expect(mediaService.verifySignature("med_1", Math.floor(Date.now() / 1000) - 10, sig)).toBe(false)
  })
})

describe("divers", () => {
  it("extension de fichier", () => {
    expect(extensionFor("image/jpeg")).toBe(".jpg")
    expect(extensionFor("application/x-foo", "rapport.XLSX")).toBe(".xlsx")
    expect(extensionFor("application/x-foo", "../../etc/passwd")).toBe(".bin")
  })
  it("import CSV de contacts", () => {
    const { rows, errors } = parseContactsCsv("name,phone,tags\nAma,+228 90 00 00 01,vip|client\nKofi;22890000002\nbad line\n")
    expect(rows).toEqual([
      { name: "Ama", phone: "+228 90 00 00 01", tags: ["vip", "client"] },
      { name: "Kofi", phone: "22890000002", tags: [] },
    ])
    expect(errors).toHaveLength(1)
  })
})
