/**
 * Point d'entree du service WhatsApp
 *
 * Ce fichier :
 * 1. Connecte MongoDB (sessions WhatsApp)
 * 2. Demarre le serveur Fastify (API REST)
 * 3. Demarre le worker BullMQ (file d'attente)
 * 4. Charge les sessions existantes depuis MongoDB pour reconnexion
 */

// Charge les variables d'environnement depuis .env
import "dotenv/config";

import mongoose from "mongoose";
import { buildServer } from "./api/server.js";
import { prisma } from "./lib/prisma.js";
import { connectionManager } from "./core/connection.manager.js";
import { SessionModel } from "./core/session.store.js";
import { webhookService } from "./core/webhook.service.js";
import { messageWorker } from "./queue/worker.js";
import { messageQueue } from "./queue/producer.js";

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI =
    process.env.MONGODB_URI || "mongodb://localhost:27017/whatsapp";

// Phase 5: Filtrer le bruit libsignal (Closing session, etc.)
const origInfo = console.info.bind(console)
const origWarn = console.warn.bind(console)
console.info = (...args: any[]) => {
    if (args.some((a: any) => typeof a === "string" && a.includes("Closing session"))) return
    if (args.some((a: any) => typeof a === "string" && a.includes("Session already closed"))) return
    if (args.some((a: any) => typeof a === "string" && a.includes("Opening session"))) return
    if (args.some((a: any) => typeof a === "string" && a.includes("Session already open"))) return
    origInfo(...args)
}
console.warn = (...args: any[]) => {
    if (args.some((a: any) => typeof a === "string" && a.includes("Session already closed"))) return
    origWarn(...args)
}

async function main() {
    console.log("╔══════════════════════════════════════════════╗");
    console.log("║     WhatsApp Service — Demarrage...          ║");
    console.log("╚══════════════════════════════════════════════╝");

    // ─── 1. Connexion MongoDB ──────────────────────────────────
    console.log("Connexion a MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB connecte");

    // ─── 2. Connexion PostgreSQL (via Prisma) ─────────────────
    console.log("Connexion a PostgreSQL...");
    await prisma.$connect();
    console.log("PostgreSQL connecte");

    // ─── 3. Nettoyage des sessions orphelines ────────────────
    const adminTenant = await prisma.tenant.findUnique({
        where: { name: "__admin__" },
        select: { id: true },
    });
    const adminTenantId = adminTenant?.id;

    if (adminTenantId) {
        // Assigner le tenant admin aux sessions connectees/connecting sans tenantId
        const assignResult = await SessionModel.updateMany(
            {
                tenantId: { $exists: false },
                status: { $in: ["connected", "connecting"] },
            },
            { $set: { tenantId: adminTenantId } },
        );
        if (assignResult.modifiedCount > 0) {
            console.log(
                `${assignResult.modifiedCount} session(s) assignee(s) au tenant admin`,
            );
        }
    }

    // Supprimer les sessions expirees sans tenantId (orphelines)
    const deleteResult = await SessionModel.deleteMany({
        tenantId: { $exists: false },
        status: "expired",
    });
    if (deleteResult.deletedCount > 0) {
        console.log(
            `  ${deleteResult.deletedCount} session(s) orpheline(s) supprimee(s)`,
        );
    }

    // ─── 4. Demarrage du serveur Fastify ─────────────────────
    console.log("Demarrage du serveur HTTP...");
    const app = await buildServer();

    await app.listen({ port: PORT, host: "0.0.0.0" });
    console.log(`Serveur ecoute sur http://localhost:${PORT}`);

    // ─── 5. Demarrage du WebhookService ─────────────────────
    webhookService.start();

    // ─── 6. Reconnexion des sessions existantes ──────────────
    console.log("Reconnexion des sessions WhatsApp existantes...");
    const activeSessions = await SessionModel.find({
        status: { $in: ["connected", "connecting"] },
        // Ne reconnecter que les sessions qui ont des credentials
        "creds.noiseKey": { $exists: true },
    }).lean();

    for (const session of activeSessions) {
        console.log(`  Reconnexion de ${session.sessionId}...`);
        connectionManager
            .startSession(session.sessionId, session.tenantId)
            .then((res) => {
                if (res.status === "connected") {
                    console.log(`${session.sessionId} reconnectee`);
                } else {
                    console.log(`${session.sessionId} en attente de scan QR`);
                }
            })
            .catch((err) => {
                console.error(
                    `Echec reconnexion ${session.sessionId}:`,
                    err.message,
                );
            });
    }

    console.log(`${activeSessions.length} session(s) restauree(s)`);

    // ─── 5. Message d'accueil ──────────────────────────────────
    console.log("");
    console.log("╔══════════════════════════════════════════════╗");
    console.log("║     WhatsApp Service prêt !                  ║");
    console.log(`║     HTTP : http://localhost:${PORT}             ║`);
    console.log(`║     Docs : http://localhost:${PORT}/health      ║`);
    console.log("╚══════════════════════════════════════════════╝");
}

// ─── Gestion de l'arret ──────────────────────────────────────────────
// On ferme proprement les connexions quand on arrete le service.

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

async function shutdown() {
    console.log("\n Arret du service...");

    // Fermer le worker BullMQ (plus de nouveaux jobs)
    console.log("  > Arret du worker...");
    await messageWorker.close();

    // Fermer la queue BullMQ
    console.log("  > Fermeture de la file...");
    await messageQueue.close();

    // Fermer les sessions Baileys actives (sans marquer expiree dans MongoDB)
    console.log("  > Deconnexion des sessions WhatsApp...");
    await connectionManager.closeAll();

    await prisma.$disconnect();
    await mongoose.disconnect();
    console.log("Bye.");

    process.exit(0);
}

// ─── Demarrage ────────────────────────────────────────────────────────
main().catch((err) => {
    console.error("Erreur fatale:", err);
    process.exit(1);
});
