/**
 * Singleton PrismaClient (Prisma 7)
 *
 * Prisma 7 utilise un "Driver Adapter" pour se connecter a la base.
 * On utilise @prisma/adapter-pg avec le driver pg natif.
 *
 * On cree une seule instance reutilisable partout dans l'app.
 */

import { PrismaClient } from "../generated/prisma/client.js"
import { PrismaPg } from "@prisma/adapter-pg"
import pg from "pg"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
})

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaPg(pool),
  })

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma
}
