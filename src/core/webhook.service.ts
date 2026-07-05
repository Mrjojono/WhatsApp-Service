import crypto from "crypto";
import pino from "pino";
import type { WAMessage } from "baileys";
import { prisma } from "../lib/prisma.js";
import { connectionManager } from "./connection.manager.js";

const logger = pino({ name: "webhook" });

interface WebhookPayload {
    event: "message.received";
    timestamp: string;
    data: {
        from: string;
        body: string;
        type: string;
        msgId: string;
        sessionId: string;
    };
}

class WebhookService {
    async start() {
        connectionManager.onMessage((tenantId, msg) => {
            this.handleIncoming(tenantId, msg).catch((err) =>
                logger.error(
                    { err: err.message },
                    "Echec traitement message entrant",
                ),
            );
        });
        logger.info("WebhookService demarre");
    }

    private async handleIncoming(tenantId: string | undefined, msg: WAMessage) {
        if (!tenantId) return;

        // Vérifier la préférence forward.enabled pour le tenant
        const pref = await prisma.preference.findUnique({
            where: {
                entityType_entityId_key: {
                    entityType: "tenant",
                    entityId: tenantId,
                    key: "forward.enabled",
                },
            },
        });
        if (pref && pref.value === false) return;

        // Récupérer les webhooks actifs du tenant pour l'événement message.received
        const webhooks = await prisma.webhook.findMany({
            where: {
                tenantId,
                active: true,
                events: { has: "message.received" },
            },
        });

        if (webhooks.length === 0) return;

        const from =
            msg.key?.remoteJid?.replace(/@s\.whatsapp\.net$/, "") || "";
        const body =
            (msg.message?.conversation as string) ||
            (msg.message?.extendedTextMessage?.text as string) ||
            "";

        const payload: WebhookPayload = {
            event: "message.received",
            timestamp: new Date().toISOString(),
            data: {
                from,
                body,
                type: msg.message ? Object.keys(msg.message)[0] : "unknown",
                msgId: msg.key?.id || "",
                sessionId: msg.key?.remoteJid || "",
            },
        };

        const payloadStr = JSON.stringify(payload);

        // Stocker le message entrant dans MessageLog
        prisma.messageLog
            .create({
                data: {
                    tenantId,
                    direction: "incoming",
                    from,
                    to: from,
                    body,
                    status: "received",
                    type: payload.data.type,
                    externalId: payload.data.msgId,
                    deliveredAt: new Date(),
                },
            })
            .catch((err) =>
                logger.error(
                    { err: err.message },
                    "Echec stockage message entrant",
                ),
            );

        for (const wh of webhooks) {
            const signature = crypto
                .createHmac("sha256", wh.secret)
                .update(payloadStr)
                .digest("hex");

            this.deliver(wh.url, wh.id, payloadStr, signature).catch((err) =>
                logger.error(
                    { webhookId: wh.id, err: err.message },
                    "Echec livraison webhook",
                ),
            );
        }
    }

    private async deliver(
        url: string,
        webhookId: string,
        body: string,
        signature: string,
        attempt = 1,
    ): Promise<void> {
        const maxRetries = 3;
        try {
            const res = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-Webhook-Signature": `sha256=${signature}`,
                    "User-Agent": "WhatsApp-Service/1.0",
                },
                body,
                signal: AbortSignal.timeout(10000),
            });

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            }

            logger.info(
                { webhookId, url, status: res.status },
                "Webhook livre avec succes",
            );
        } catch (err) {
            if (attempt < maxRetries) {
                const delay = Math.pow(3, attempt - 1) * 1000;
                logger.warn(
                    { webhookId, attempt, delay },
                    "Echec livraison webhook, nouvelle tentative...",
                );
                await new Promise((resolve) => setTimeout(resolve, delay));
                return this.deliver(
                    url,
                    webhookId,
                    body,
                    signature,
                    attempt + 1,
                );
            }
            logger.error(
                { webhookId, url, attempt, err: (err as Error).message },
                "Echec livraison webhook apres toutes les tentatives",
            );
        }
    }
}

export const webhookService = new WebhookService();
