import type { FastifyInstance } from "fastify";
import { randomBytes } from "crypto";
import { prisma } from "../../lib/prisma.js";

export default async function webhookRoutes(app: FastifyInstance) {
    // ─── Lister les webhooks du tenant ──────────────────────────
    app.get("/api/v1/webhooks", async (request) => {
        const tenantId = request.tenantId!;
        const webhooks = await prisma.webhook.findMany({
            where: { tenantId },
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                url: true,
                events: true,
                active: true,
                createdAt: true,
            },
        });
        return { webhooks };
    });

    // ─── Créer un webhook ──────────────────────────────────────
    app.post<{
        Body: { url: string; events: string[]; secret?: string };
    }>("/api/v1/webhooks", async (request, reply) => {
        const tenantId = request.tenantId!;
        const { url, events, secret } = request.body;

        if (!url || !events || events.length === 0) {
            return reply.status(400).send({
                error: "Les champs 'url' et 'events' sont requis",
            });
        }

        const validEvents = [
            "message.received",
            "message.delivered",
            "message.failed",
        ];
        for (const e of events) {
            if (!validEvents.includes(e)) {
                return reply.status(400).send({
                    error: `Événement invalide: "${e}". Valides: ${validEvents.join(", ")}`,
                });
            }
        }

        const webhook = await prisma.webhook.create({
            data: {
                url,
                events,
                secret: secret || randomBytes(16).toString("hex"),
                tenantId,
            },
        });

        return {
            success: true,
            webhook: {
                id: webhook.id,
                url: webhook.url,
                events: webhook.events,
                secret: webhook.secret,
                active: webhook.active,
            },
        };
    });

    // ─── Supprimer un webhook ───────────────────────────────────
    app.delete<{ Params: { id: string } }>(
        "/api/v1/webhooks/:id",
        async (request, reply) => {
            const tenantId = request.tenantId!;
            const { id } = request.params;

            const wh = await prisma.webhook.findUnique({ where: { id } });
            if (!wh || wh.tenantId !== tenantId) {
                return reply.status(404).send({ error: "Webhook introuvable" });
            }

            await prisma.webhook.delete({ where: { id } });
            return { success: true };
        },
    );

    // ─── Tester un webhook (envoie un payload factice) ─────────
    app.post<{ Params: { id: string } }>(
        "/api/v1/webhooks/:id/test",
        async (request, reply) => {
            const tenantId = request.tenantId!;
            const { id } = request.params;

            const wh = await prisma.webhook.findUnique({ where: { id } });
            if (!wh || wh.tenantId !== tenantId) {
                return reply.status(404).send({ error: "Webhook introuvable" });
            }

            const crypto = await import("crypto");
            const testPayload = JSON.stringify({
                event: "message.received",
                timestamp: new Date().toISOString(),
                data: {
                    from: "22890123456",
                    body: "Ceci est un message de test",
                    type: "conversation",
                    msgId: "test-" + Date.now(),
                    sessionId: "test-session",
                },
            });

            const signature = crypto
                .createHmac("sha256", wh.secret)
                .update(testPayload)
                .digest("hex");

            try {
                const res = await fetch(wh.url, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-Webhook-Signature": `sha256=${signature}`,
                        "User-Agent": "WhatsApp-Service/1.0",
                    },
                    body: testPayload,
                    signal: AbortSignal.timeout(5000),
                });

                return {
                    success: res.ok,
                    status: res.status,
                    statusText: res.statusText,
                };
            } catch (err: any) {
                return reply.status(502).send({
                    success: false,
                    error: `Impossible de joindre l'URL: ${err.message}`,
                });
            }
        },
    );
}
