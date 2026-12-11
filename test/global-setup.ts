/**
 * Prepare la base de test : creation si besoin + migrations.
 * Les tests unitaires n'en ont pas besoin, mais la base est preparee une fois pour tous.
 */
import { execSync } from "node:child_process"
import { rmSync } from "node:fs"
import pg from "pg"

export default async function setup() {
  const url = new URL(process.env.TEST_DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/whatsapp_test")
  const dbName = url.pathname.slice(1)
  const admin = new URL(url)
  admin.pathname = "/postgres"

  const client = new pg.Client({ connectionString: admin.toString() })
  try {
    await client.connect()
    const exists = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [dbName])
    if (exists.rowCount === 0) await client.query(`CREATE DATABASE "${dbName}"`)
  } catch (err) {
    console.warn(`\n[tests] PostgreSQL indisponible (${(err as Error).message}) : les tests d'integration echoueront.\n`)
    return
  } finally {
    await client.end().catch(() => undefined)
  }

  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: url.toString() },
    stdio: "pipe",
  })

  return () => rmSync("./.test-media", { recursive: true, force: true })
}
