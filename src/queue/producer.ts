/**
 * BullMQ Producer — File d'attente des messages
 *
 * Quand un message est envoye via l'API, on ne l'envoie pas directement
 * via Baileys (qui est asynchrone). On le met dans une file Redis (BullMQ)
 * et un worker le traite en arriere-plan.
 *
 * Avantages :
 * - L'API repond vite (elle ne bloque pas sur l'envoi WhatsApp)
 * - Si Baileys est temporairement indisponible, les messages sont retentes
 * - On peut scaler horizontalement (plusieurs workers)
 */

import { Queue } from "bullmq";
import type { AnyMessageContent } from "baileys";

// BullMQ accepte une URL Redis en string (plus simple et evite les conflits de types)
const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

// ─── Types des jobs ───────────────────────────────────────────────────

export interface SendMessageJob {
    sessionId: string;
    to: string;
    content: AnyMessageContent;
    logId: string;
    tenantId: string;
    broadcastId?: string;
    scheduledAt?: string; // ISO string
}

// ─── Creation de la file ──────────────────────────────────────────────
// On exporte une instance unique de la queue BullMQ

export const messageQueue = new Queue<SendMessageJob>("whatsapp-messages", {
    connection: { url: REDIS_URL },
    defaultJobOptions: {
        // Tenter 5 fois en cas d'echec, avec un delai progressif
        attempts: 5,
        backoff: {
            type: "exponential",
            delay: 2000, // 2s, 4s, 8s, 16s, 32s
        },
        // Supprimer les jobs completes apres 1 heure
        removeOnComplete: { age: 3600 },
        // Supprimer les jobs echoues apres 1 jour
        removeOnFail: { age: 86400 },
    },
});
