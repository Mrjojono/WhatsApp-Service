import { describe, expect, it } from "vitest"
import { decryptJson, encryptJson, hmacSha256, isEncrypted, safeEqual } from "../../src/common/crypto.js"
import { envelope, withMeta } from "../../src/common/http.js"
import { paginated } from "../../src/common/pagination.js"
import { assertPublicUrl, isPrivateIp } from "../../src/infra/net.js"
import { chatIdToJid, jidToChatId, normalizeChatId } from "../../src/common/phone.js"
import { parseContactsCsv } from "../../src/modules/contacts/contacts.csv.js"
import { signedMediaUrl, verifyMediaSignature } from "../../src/modules/media/media.signing.js"
import { extensionFor } from "../../src/modules/media/media.storage.js"
import { buildPayload, sign } from "../../src/modules/webhooks/webhook-payload.js"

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
  it("signature webhook v1 = HMAC SHA-256 de timestamp.corps", () => {
    expect(sign("secret", 1700000000, "{}")).toBe(`v1=${hmacSha256("secret", "1700000000.{}")}`)
    expect(sign("secret", 1700000001, "{}")).not.toBe(sign("secret", 1700000000, "{}"))
  })
  it("payload message.received : format evenement + alias", () => {
    const p = buildPayload({
      id: "evt_1",
      type: "message.received",
      createdAt: "2026-01-01T00:00:00.000Z",
      tenantId: "t1",
      data: { id: "m1", chatId: "228", body: "Salut", payload: { selectedButtonId: "yes" } },
    })
    expect(p).toMatchObject({
      id: "evt_1",
      type: "message.received",
      tenantId: "t1",
      data: { messageId: "m1", from: "228", text: "Salut", selectedButtonId: "yes" },
    })
  })
  it("chiffrement AES-256-GCM : aller-retour, detection d'alteration, compat donnees en clair", () => {
    const sealed = encryptJson("un-secret-de-test-assez-long", "p", { a: 1, b: "x" })
    expect(isEncrypted(sealed)).toBe(true)
    expect(JSON.stringify(sealed)).not.toContain('"x"')
    expect(decryptJson("un-secret-de-test-assez-long", "p", sealed)).toEqual({ a: 1, b: "x" })
    expect(() => decryptJson("autre-secret-de-test-assez-long", "p", sealed)).toThrow()
    expect(() => decryptJson("un-secret-de-test-assez-long", "p", { ...sealed, data: Buffer.from("x").toString("base64") })).toThrow()
    expect(decryptJson("s", "p", { plain: true })).toEqual({ plain: true })
  })
  it("enveloppe de reponse", () => {
    expect(envelope({ id: 1 })).toEqual({ success: true, data: { id: 1 } })
    expect(envelope(withMeta([1], { hasMore: false }))).toEqual({ success: true, data: [1], meta: { hasMore: false } })
    expect((envelope(paginated({ items: [1, 2], total: 3 }, { page: 1, limit: 2 })) as { meta: unknown }).meta).toEqual({ page: 1, limit: 2, total: 3, totalPages: 2 })
    const error = { success: false, error: { code: "X" } }
    expect(envelope(error)).toBe(error)
  })
  it("liens medias signes : valides, alteres, expires", () => {
    const url = new URL(signedMediaUrl("med_1", 60))
    const exp = Number(url.searchParams.get("exp"))
    const sig = url.searchParams.get("sig")!
    expect(verifyMediaSignature("med_1", exp, sig)).toBe(true)
    expect(verifyMediaSignature("med_2", exp, sig)).toBe(false)
    expect(verifyMediaSignature("med_1", exp + 1, sig)).toBe(false)
    expect(verifyMediaSignature("med_1", Math.floor(Date.now() / 1000) - 10, sig)).toBe(false)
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
