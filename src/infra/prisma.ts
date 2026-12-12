/**
 * Connexion PostgreSQL (Prisma) et helpers transverses.
 *
 * Regle d'architecture : `prisma` n'est importe que par les fichiers *.repository.ts
 * (verifie par test/unit/architecture.test.ts). Aucune requete SQL ecrite a la main.
 */
import { PrismaPg } from "@prisma/adapter-pg"
import pg from "pg"
import { env } from "../config/env.js"
import { Prisma, PrismaClient } from "../generated/prisma/client.js"

export const pool = new pg.Pool({ connectionString: env.DATABASE_URL, max: 10 })
export const prisma = new PrismaClient({ adapter: new PrismaPg(pool) })

export { Prisma }
export type Db = typeof prisma

/** Violation de contrainte d'unicite (P2002). */
export const isUniqueViolation = (err: unknown): boolean =>
  err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002"

/** Enregistrement introuvable pour update/delete (P2025). */
export const isRecordNotFound = (err: unknown): boolean =>
  err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025"

/** Valeur stockable dans une colonne JSON. */
export const asJson = (value: unknown) => value as Prisma.InputJsonValue

/** Verifie que la base repond (requete Prisma minimale). */
export async function pingDatabase() {
  await prisma.tenant.findFirst({ select: { id: true } })
}

export const disconnectDatabase = () => prisma.$disconnect()
