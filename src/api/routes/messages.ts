import type { FastifyInstance } from "fastify";
import { prisma } from "../../lib/prisma.js";
import { connectionManager } from "../../core/connection.manager.js";
import { messageQueue } from "../../queue/producer.js";
import { SessionModel } from "../../core/session.store.js";
import type { AnyMessageContent } from "baileys";

function getFindSessionFilter(
    tenantId: string,
    isAdmin: boolean,
    reqSessionId?: string,
) {
    if (reqSessionId) {
        return { sessionId: reqSessionId, status: "connected" };
    }
    const filter: Record<string, unknown> = { status: "connected" };
    if (!isAdmin) filter.tenantId = tenantId;
    return filter;
}

async function findSession(
    tenantId: string,
    isAdmin: boolean,
    reqSessionId?: string,
) {
    return SessionModel.findOne(
        getFindSessionFilter(tenantId, isAdmin, reqSessionId),
    ).lean();
}

interface ButtonDef {
    id?: string;
    text: string;
    type?: string;
    url?: string;
    phoneNumber?: string;
    copyCode?: string;
    sections?: Array<{
        title?: string;
        rows: Array<{ id: string; title: string; description?: string }>;
    }>;
}

function buildMessageContent(
    text: string,
    type?: string,
    mediaUrl?: string,
    buttons?: ButtonDef[],
    footer?: string,
): AnyMessageContent {
    if (type === "image" && mediaUrl) {
        return {
            image: { url: mediaUrl },
            caption: text,
            footer,
        } as unknown as AnyMessageContent;
    }
    if (buttons && buttons.length > 0) {
        return { text, buttons, footer } as unknown as AnyMessageContent;
    }
    return { text, footer } as unknown as AnyMessageContent;
}

async function enqueueMessage(
    sessionId: string,
    phone: string,
    content: AnyMessageContent,
    logId: string,
    tenantId: string,
    scheduledAt?: string,
    broadcastId?: string,
) {
    const jobData = {
        sessionId,
        to: phone,
        content,
        logId,
        tenantId,
        broadcastId,
        scheduledAt,
    };
    if (scheduledAt) {
        const delay = new Date(scheduledAt).getTime() - Date.now();
        if (delay > 0) {
            await messageQueue.add("send-message", jobData, { delay });
            return;
        }
    }
    await messageQueue.add("send-message", jobData);
}

export default async function messageRoutes(app: FastifyInstance) {
    // ─── Envoyer un message (simple ou programme) ────────────────────
    app.post<{
        Body: {
            to: string;
            text?: string;
            type?: string;
            mediaUrl?: string;
            sessionId?: string;
            scheduledAt?: string;
            footer?: string;
            buttons?: ButtonDef[];
        };
    }>("/api/v1/messages", async (request, reply) => {
        const {
            to,
            text,
            type,
            mediaUrl,
            sessionId: reqSessionId,
            scheduledAt,
            footer,
            buttons,
        } = request.body;
        const tenantId = request.tenantId!;
        const isAdmin = request.isAdmin;

        if (!to || !text) {
            return reply
                .status(400)
                .send({ error: "Les champs 'to' et 'text' sont requis" });
        }

        const phone = to.replace(/[^0-9]/g, "");
        const session = await findSession(
            tenantId,
            isAdmin ?? false,
            reqSessionId,
        );
        if (!session) {
            let message = "Aucune session WhatsApp connectee.";
            if (reqSessionId)
                message = `Session "${reqSessionId}" introuvable ou non connectee.`;
            return reply.status(503).send({ error: message });
        }

        const content = buildMessageContent(
            text,
            type,
            mediaUrl,
            buttons,
            footer,
        );
        const logTenantId = tenantId || session.tenantId;
        if (!logTenantId) {
            return reply.status(500).send({
                error: "Erreur interne : session sans tenant. Supprimez la session et recommencez.",
            });
        }

        const isScheduled = !!(
            scheduledAt && new Date(scheduledAt).getTime() > Date.now()
        );
        const log = await prisma.messageLog.create({
            data: {
                tenantId: logTenantId,
                to: phone,
                body: text,
                status: isScheduled ? "scheduled" : "pending",
                type:
                    buttons && buttons.length > 0
                        ? "interactive"
                        : type || "text",
                scheduledAt: isScheduled ? new Date(scheduledAt!) : null,
            },
        });

        await enqueueMessage(
            session.sessionId,
            phone,
            content,
            log.id,
            logTenantId,
            scheduledAt,
        );

        return {
            success: true,
            messageId: log.id,
            status: isScheduled ? "scheduled" : "queued",
        };
    });

    // ─── Diffusion (broadcast) ────────────────────────────────────────
    app.post<{
        Body: {
            to: string[];
            text?: string;
            type?: string;
            mediaUrl?: string;
            sessionId?: string;
            scheduledAt?: string;
            footer?: string;
            buttons?: ButtonDef[];
        };
    }>("/api/v1/messages/broadcast", async (request, reply) => {
        const {
            to,
            text,
            type,
            mediaUrl,
            sessionId: reqSessionId,
            scheduledAt,
            footer,
            buttons,
        } = request.body;
        const tenantId = request.tenantId!;
        const isAdmin = request.isAdmin;

        if (!to || !Array.isArray(to) || to.length === 0 || !text) {
            return reply.status(400).send({
                error: "'to' doit etre un tableau non vide et 'text' est requis",
            });
        }

        const session = await findSession(
            tenantId,
            isAdmin ?? false,
            reqSessionId,
        );
        if (!session) {
            let message = "Aucune session WhatsApp connectee.";
            if (reqSessionId)
                message = `Session "${reqSessionId}" introuvable ou non connectee.`;
            return reply.status(503).send({ error: message });
        }

        const content = buildMessageContent(
            text,
            type,
            mediaUrl,
            buttons,
            footer,
        );
        const logTenantId = tenantId || session.tenantId;
        if (!logTenantId) {
            return reply.status(500).send({
                error: "Erreur interne : session sans tenant. Supprimez la session et recommencez.",
            });
        }

        const broadcastId = crypto.randomUUID();
        const isScheduled = !!(
            scheduledAt && new Date(scheduledAt).getTime() > Date.now()
        );
        const defaultStatus = isScheduled ? "scheduled" : "pending";

        const logs = await Promise.all(
            to.map((recipient) => {
                const phone = recipient.replace(/[^0-9]/g, "");
                return prisma.messageLog.create({
                    data: {
                        tenantId: logTenantId,
                        to: phone,
                        body: text,
                        status: defaultStatus,
                        type:
                            buttons && buttons.length > 0
                                ? "interactive"
                                : type || "text",
                        broadcastId,
                        scheduledAt: isScheduled
                            ? new Date(scheduledAt!)
                            : null,
                    },
                });
            }),
        );

        await Promise.all(
            logs.map((log) =>
                enqueueMessage(
                    session.sessionId,
                    log.to,
                    content,
                    log.id,
                    logTenantId,
                    scheduledAt,
                    broadcastId,
                ),
            ),
        );

        return {
            success: true,
            broadcastId,
            total: logs.length,
            status: isScheduled ? "scheduled" : "queued",
        };
    });

    // ─── Lister les messages programmés ──────────────────────────────
    app.get("/api/v1/messages/scheduled", async (request, reply) => {
        const tenantId = request.tenantId!;
        const { query } = request;
        const page = Number((query as any).page) || 1;
        const limit = Number((query as any).limit) || 50;
        const skip = (page - 1) * limit;

        const where: Record<string, unknown> = {
            tenantId,
            status: "scheduled",
        };

        const [messages, total] = await Promise.all([
            prisma.messageLog.findMany({
                where,
                orderBy: { scheduledAt: "asc" },
                skip,
                take: limit,
            }),
            prisma.messageLog.count({ where }),
        ]);

        return { messages, total, page, totalPages: Math.ceil(total / limit) };
    });

    // ─── Annuler un message programme ────────────────────────────────
    app.delete<{ Params: { id: string } }>(
        "/api/v1/messages/scheduled/:id",
        async (request, reply) => {
            const tenantId = request.tenantId!;
            const { id } = request.params;

            const msg = await prisma.messageLog.findUnique({ where: { id } });
            if (!msg || msg.tenantId !== tenantId) {
                return reply.status(404).send({ error: "Message introuvable" });
            }
            if (msg.status !== "scheduled") {
                return reply.status(400).send({
                    error: "Seuls les messages programmés peuvent etre annules",
                });
            }

            await prisma.messageLog.update({
                where: { id },
                data: { status: "cancelled" },
            });

            // Supprimer le job BullMQ en attente
            const jobs = await messageQueue.getWaiting();
            for (const job of jobs) {
                if (job.data.logId === id) {
                    await job.remove();
                    break;
                }
            }

            return { success: true };
        },
    );

    // ─── Historique des messages ────────────────────────────────────
    app.get("/api/v1/messages", async (request, reply) => {
        const tenantId = request.tenantId!;
        const { query } = request;
        const page = Number((query as any).page) || 1;
        const limit = Number((query as any).limit) || 50;
        const skip = (page - 1) * limit;
        const direction = (query as any).direction as string | undefined;
        const status = (query as any).status as string | undefined;

        const where: Record<string, unknown> = { tenantId };
        if (direction === "incoming" || direction === "outgoing") {
            where.direction = direction;
        }
        if (status) {
            where.status = status;
        }
        // Par defaut, cacher les scheduled/cancelled dans la vue historique normal
        if (!status) {
            where.status = { notIn: ["scheduled", "cancelled"] } as any;
        }

        const [messages, total] = await Promise.all([
            prisma.messageLog.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma.messageLog.count({ where }),
        ]);

        return { messages, total, page, totalPages: Math.ceil(total / limit) };
    });
}
