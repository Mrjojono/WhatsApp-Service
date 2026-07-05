/**
 * BullMQ Worker — Consommateur de la file d'attente
 *
 * Ce worker tourne en arriere-plan et ecoute la queue "whatsapp-messages".
 * Pour chaque message, il :
 * 1. Recupere la session Baileys correspondante
 * 2. Envoie le message via WhatsApp
 * 3. Met a jour le statut dans la base de donnees (MessageLog)
 *
 * NOTA : ce worker est independant du serveur HTTP. On pourrait le
 * faire tourner dans un processus separe pour scaler.
 */

import { Worker } from "bullmq";
import pino from "pino";

import { connectionManager } from "../core/connection.manager.js";
import { prisma } from "../lib/prisma.js";
import type { SendMessageJob } from "./producer.js";

const logger = pino({ name: "worker" });

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

// ─── Worker ───────────────────────────────────────────────────────────

export const messageWorker = new Worker<SendMessageJob>(
    "whatsapp-messages",
    async (job) => {
        const { sessionId, to, content, logId, tenantId } = job.data;

        logger.info({ logId, to }, "Envoi du message...");

        try {
            // Envoyer via Baileys
            const messageId = await connectionManager.sendMessage(
                sessionId,
                to,
                content,
            );

            // Mettre a jour le log : envoye
            await prisma.messageLog.update({
                where: { id: logId },
                data: {
                    status: "sent",
                    externalId: messageId ?? null,
                    sentAt: new Date(),
                },
            });

            logger.info({ logId, messageId }, "Message envoye avec succes");
            return { success: true, messageId };
        } catch (error) {
            // Mettre a jour le log : echec
            const errorMsg =
                error instanceof Error ? error.message : "Erreur inconnue";

            await prisma.messageLog.update({
                where: { id: logId },
                data: {
                    status: "failed",
                    errorMsg,
                },
            });

            logger.error({ logId, error: errorMsg }, "Echec de l'envoi");

            // Relancer l'erreur pour que BullMQ retente le job
            throw error;
        }
    },
    {
        connection: { url: REDIS_URL },
        // Traiter 5 messages en parallele maximum
        concurrency: 5,
    },
);

// ─── Evenements du worker ─────────────────────────────────────────────

messageWorker.on("completed", (job) => {
    logger.info({ jobId: job.id }, "Job termine");
});

messageWorker.on("failed", (job, error) => {
    logger.error({ jobId: job?.id, error: error.message }, "Job echoue");
});

messageWorker.on("error", (error) => {
    logger.error({ error: error.message }, "Erreur du worker");
});

logger.info("Worker demarre et en attente de messages...");
