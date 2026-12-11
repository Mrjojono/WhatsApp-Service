import { PrismaPg } from "@prisma/adapter-pg"
import pg from "pg"
import { env } from "../config/env.js"
import { PrismaClient } from "../generated/prisma/client.js"

export const pool = new pg.Pool({ connectionString: env.DATABASE_URL, max: 10 })
export const prisma = new PrismaClient({ adapter: new PrismaPg(pool) })

export { Prisma } from "../generated/prisma/client.js"
