import pino from "pino"
import { describe, expect, it } from "vitest"
import { quietLogger } from "../../src/infra/logger.js"

describe("logger Baileys", () => {
  it("ramene les erreurs attendues au niveau debug, garde les autres", () => {
    const lines: Array<{ level: number; msg: string }> = []
    const log = quietLogger(pino({ level: "trace" }, { write: (line: string) => lines.push(JSON.parse(line)) }))

    log.error({ fullErrorNode: { attrs: { code: "515" } } }, "stream errored out")
    log.error({ error: {} }, "transaction failed, rolling back")
    log.error({ err: { message: "No session found to decrypt message" } }, "failed to decrypt message")
    log.child({ x: 1 }).warn({ msgId: "x" }, "smax-invalid (479): stanza rejected by server")
    log.error({ fullErrorNode: { attrs: { code: "401" } } }, "stream errored out")
    log.error({ err: { message: "Bad MAC" } }, "failed to decrypt message")
    log.warn("plain warning")

    expect(lines.map((l) => [l.level, l.msg])).toEqual([
      [20, "stream errored out"],
      [20, "transaction failed, rolling back"],
      [20, "failed to decrypt message"],
      [20, "smax-invalid (479): stanza rejected by server"],
      [50, "stream errored out"],
      [50, "failed to decrypt message"],
      [40, "plain warning"],
    ])
  })
})
