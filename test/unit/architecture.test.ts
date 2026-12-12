/**
 * Regles d'architecture du backend, verifiees a chaque execution des tests :
 *  - aucune requete SQL ecrite a la main : tout passe par l'ORM Prisma ;
 *  - seuls les repositories (et infra/prisma.ts) accedent a la base ;
 *  - les controleurs ne contiennent pas de logique metier d'acces aux donnees ;
 *  - pas de fichier fourre-tout.
 */
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const SRC = path.resolve(import.meta.dirname, "../../src")
const MAX_LINES = 250

function sourceFiles(dir = SRC): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === "generated" ? [] : sourceFiles(full)
    return entry.name.endsWith(".ts") ? [full] : []
  })
}

const files = sourceFiles().map((file) => ({ file: path.relative(SRC, file), code: readFileSync(file, "utf8") }))
const offenders = (predicate: (f: { file: string; code: string }) => boolean) => files.filter(predicate).map((f) => f.file)

describe("architecture", () => {
  it("aucune requete SQL brute ($queryRaw, $executeRaw...)", () => {
    expect(offenders((f) => /\$(query|execute)Raw/.test(f.code))).toEqual([])
  })

  it("prisma n'est importe que par les repositories", () => {
    const importsPrisma = /import\s*\{[^}]*\bprisma\b[^}]*\}\s*from\s*"[./]*infra\/prisma\.js"/
    const allowed = (file: string) => file.endsWith(".repository.ts") || file === path.join("infra", "prisma.ts")
    expect(offenders((f) => importsPrisma.test(f.code) && !allowed(f.file))).toEqual([])
  })

  it("les controleurs et les routes n'accedent pas aux repositories", () => {
    expect(offenders((f) => /\.(controller|routes)\.ts$/.test(f.file) && /\.repository\.js"/.test(f.code))).toEqual([])
  })

  it(`aucun fichier de plus de ${MAX_LINES} lignes`, () => {
    expect(offenders((f) => f.code.split("\n").length > MAX_LINES)).toEqual([])
  })
})
