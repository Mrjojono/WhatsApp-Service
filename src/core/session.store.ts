import mongoose, { Schema, Document } from "mongoose";
import type { AuthenticationCreds, AuthenticationState, SignalDataSet, SignalDataTypeMap } from "baileys";
import { initAuthCreds } from "baileys/lib/Utils/auth-utils.js";
import pino from "pino";

export interface ISession extends Document {
  sessionId: string;
  tenantId: string;
  phoneNumber: string;
  status: "connecting" | "connected" | "disconnected" | "expired";
  creds: Record<string, unknown>;
  keys: Record<string, unknown>;
  qrCode: string | null;
  pairedAt: Date | null;
  lastSeen: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema<ISession>(
  {
    sessionId: { type: String, required: true, unique: true },
    tenantId: { type: String, required: true, index: true },
    phoneNumber: { type: String, default: "" },
    status: {
      type: String,
      enum: ["connecting", "connected", "disconnected", "expired"],
      default: "connecting",
    },
    creds: { type: Schema.Types.Mixed, default: {} },
    keys: { type: Schema.Types.Mixed, default: {} },
    qrCode: { type: String, default: null },
    pairedAt: { type: Date, default: null },
    lastSeen: { type: Date, default: null },
  },
  {
    timestamps: true,
    collection: "whatsapp_sessions",
  },
);

sessionSchema.index({ tenantId: 1, status: 1 });
sessionSchema.index({ status: 1 });

export const SessionModel = mongoose.model<ISession>("Session", sessionSchema);

// ─── MongoDB Auth State pour Baileys ──────────────────────────────────
// Remplace useMultiFileAuthState() : creds + keys stockés dans MongoDB
// Fallback : si MongoDB est vide, importer depuis les fichiers (migration)

const logger = pino({ name: "mongodb-auth", level: "warn" })

function convertBinary(o: unknown): unknown {
  if (!o || typeof o !== "object") return o
  if (Array.isArray(o)) return o.map(convertBinary)
  // BSON Binary : { buffer, sub_type, position } → Buffer
  if ("buffer" in o && "sub_type" in o && o.buffer instanceof Uint8Array && !(o instanceof Uint8Array)) {
    return Buffer.from(o.buffer as Uint8Array)
  }
  const r: Record<string, unknown> = {}
  for (const k of Object.keys(o as Record<string, unknown>)) {
    r[k] = convertBinary((o as Record<string, unknown>)[k])
  }
  return r
}

async function migrateFromFileAuth(sessionId: string): Promise<{
  creds: Record<string, unknown>
  keys: Record<string, unknown>
}> {
  const fs = await import("fs")
  const path = await import("path")
  const sessionDir = path.default.join("sessions", sessionId)

  if (!fs.existsSync(sessionDir)) return { creds: {}, keys: {} }

  const files = fs.readdirSync(sessionDir).filter((f) => f.endsWith(".json"))
  const credsFile = files.find((f) => f === "creds.json")
  const keyFiles = files.filter((f) => f !== "creds.json")

  // BufferJSON permet de serialiser/deserialiser les Buffer
  const { BufferJSON } = await import("baileys")

  let creds: Record<string, unknown> = {}
  if (credsFile) {
    creds = JSON.parse(
      fs.readFileSync(path.default.join(sessionDir, credsFile), "utf-8"),
      BufferJSON.reviver,
    )
  }

  const keys: Record<string, unknown> = {}
  for (const file of keyFiles) {
    const dashIdx = file.indexOf("-")
    if (dashIdx === -1) continue
    const type = file.slice(0, dashIdx)
    const id = file.slice(dashIdx + 1, -5)
    if (!keys[type]) keys[type] = {}
    ;(keys[type] as Record<string, unknown>)[id] = JSON.parse(
      fs.readFileSync(path.default.join(sessionDir, file), "utf-8"),
      BufferJSON.reviver,
    )
  }

  return { creds, keys }
}

export async function useMongoDBAuthState(
  sessionId: string,
): Promise<{ state: AuthenticationState; saveCreds: () => Promise<void> }> {
  let doc = await SessionModel.findOne({ sessionId }).lean()

  // Convertir les BSON Binary → Buffer pour Baileys
  let creds = convertBinary(doc?.creds ?? {}) as unknown as AuthenticationCreds
  let keysData = convertBinary(doc?.keys ?? {}) as Record<string, unknown>

  // Fallback : importer depuis les fichiers si MongoDB est vide
  const hasCreds = Object.keys(creds as any).length > 0
  if (!hasCreds) {
    const migrated = await migrateFromFileAuth(sessionId)
    if (Object.keys(migrated.creds).length > 0) {
      creds = migrated.creds as unknown as AuthenticationCreds
      keysData = migrated.keys
      // Sauvegarder dans MongoDB immédiatement
      await SessionModel.updateOne(
        { sessionId },
        { $set: { creds: creds as Record<string, unknown>, keys: keysData as Record<string, unknown> } },
        { upsert: true },
      ).catch((err: Error) =>
        logger.error({ err: err.message }, "Echec migration fichiers → MongoDB"),
      )
      logger.info(`Credentials migres depuis fichiers pour ${sessionId}`)
    } else {
      // Aucun creds stocké : générer des credentials frais pour Baileys
      creds = initAuthCreds()
      keysData = {}
      await SessionModel.updateOne(
        { sessionId },
        { $set: { creds: creds as Record<string, unknown>, keys: {} } },
        { upsert: true },
      ).catch((err: Error) =>
        logger.error({ err: err.message }, "Echec init creds MongoDB"),
      )
      logger.info(`Credentials frais generes pour ${sessionId}`)
    }
  }

  let writeTimer: NodeJS.Timeout | null = null

  function scheduleKeysWrite() {
    if (writeTimer) clearTimeout(writeTimer)
    writeTimer = setTimeout(async () => {
      writeTimer = null
      await SessionModel.updateOne(
        { sessionId },
        { $set: { keys: keysData as Record<string, unknown> } },
        { upsert: true },
      ).catch((err: Error) =>
        logger.error({ err: err.message }, "Echec ecriture keys MongoDB"),
      )
    }, 2000)
  }

  const keys: AuthenticationState["keys"] = {
    get: async <T extends keyof SignalDataTypeMap>(type: T, ids: string[]) => {
      const bag = (keysData[type] ?? {}) as Record<string, SignalDataTypeMap[T]>
      const result: Record<string, SignalDataTypeMap[T]> = {}
      for (const id of ids) {
        if (bag[id] !== undefined) result[id] = bag[id]
      }
      return result
    },
    set: async (data: SignalDataSet) => {
      for (const [type, entries] of Object.entries(data)) {
        if (!keysData[type]) keysData[type] = {}
        Object.assign(keysData[type] as Record<string, unknown>, entries)
      }
      scheduleKeysWrite()
    },
    clear: async () => {
      for (const key of Object.keys(keysData)) {
        delete keysData[key]
      }
      await SessionModel.updateOne(
        { sessionId },
        { $unset: { keys: "" } },
      ).catch((err: Error) =>
        logger.error({ err: err.message }, "Echec clear keys MongoDB"),
      )
    },
  }

  const saveCreds = async () => {
    await SessionModel.updateOne(
      { sessionId },
      {
        $set: {
          creds: creds as Record<string, unknown>,
          keys: keysData as Record<string, unknown>,
        },
      },
      { upsert: true },
    ).catch((err: Error) =>
      logger.error({ err: err.message }, "Echec sauvegarde creds MongoDB"),
    )
  }

  return { state: { creds, keys }, saveCreds }
}

// ─── Fonctions utilitaires ────────────────────────────────────────────

export async function loadCreds(sessionId: string) {
  return SessionModel.findOne({ sessionId }).lean();
}

export async function updateQR(
  sessionId: string,
  qrCode: string,
  tenantId?: string,
): Promise<void> {
  const $set: Record<string, unknown> = { qrCode, status: "connecting" }
  if (tenantId) $set.tenantId = tenantId
  await SessionModel.updateOne(
    { sessionId },
    { $set },
    { upsert: true },
  );
}

export async function expireSession(sessionId: string): Promise<void> {
  await SessionModel.updateOne(
    { sessionId },
    { $set: { status: "expired", qrCode: null } },
  );
}

export async function deleteSessionFiles(sessionId: string): Promise<void> {
  const fs = await import("fs")
  const path = await import("path")
  const sessionDir = path.default.join("sessions", sessionId)
  if (fs.existsSync(sessionDir)) {
    fs.rmSync(sessionDir, { recursive: true, force: true })
  }
}
