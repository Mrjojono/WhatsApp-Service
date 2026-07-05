import type { FastifyInstance } from "fastify";
import { connectionManager } from "../../core/connection.manager.js";
import { SessionModel } from "../../core/session.store.js";

export default async function sessionRoutes(app: FastifyInstance) {
    app.post<{ Body: { sessionId?: string; tenantId?: string } }>(
        "/api/v1/sessions/start",
        async (request, reply) => {
            const tenantId = request.tenantId!;
            const isAdmin = request.isAdmin;

            const sessionId =
                request.body.sessionId || `session_${tenantId}_${Date.now()}`;

            // Admin peut creer une session pour un autre tenant
            let effectiveTenantId = tenantId;
            if (isAdmin && request.body.tenantId) {
                effectiveTenantId = request.body.tenantId;
            }

            try {
                const result = await connectionManager.startSession(
                    sessionId,
                    effectiveTenantId,
                );

                return {
                    sessionId,
                    qrCode: result.qrCode,
                    status: result.status,
                    message:
                        "Scannez le QR code avec WhatsApp > Appareils lies > Lier un appareil",
                };
            } catch (err: any) {
                return reply.status(408).send({
                    error:
                        err.message || "Erreur lors du demarrage de la session",
                });
            }
        },
    );

    app.get("/api/v1/sessions/qr", async (request, reply) => {
        const { query } = request;
        const sessionId = (query as any).sessionId as string;

        if (!sessionId) {
            return reply
                .status(400)
                .send({ error: "Parametre 'sessionId' requis" });
        }

        const session = await SessionModel.findOne({ sessionId }).lean();
        if (!session) {
            return reply.status(404).send({ error: "Session non trouvee" });
        }

        return {
            sessionId,
            status: session.status,
            phoneNumber: session.phoneNumber,
            qrCode: session.qrCode,
            pairedAt: session.pairedAt,
        };
    });

    app.get("/api/v1/sessions", async (request, reply) => {
        const tenantId = request.tenantId!;
        const isAdmin = request.isAdmin;

        const filter: Record<string, unknown> = {};
        if (!isAdmin) filter.tenantId = tenantId;

        const sessions = await SessionModel.find(filter)
            .sort({ updatedAt: -1 })
            .lean();

        return {
            sessions: sessions.map((s) => ({
                sessionId: s.sessionId,
                status: s.status,
                tenantId: s.tenantId,
                phoneNumber: s.phoneNumber,
                qrCode: s.qrCode,
                pairedAt: s.pairedAt,
                updatedAt: s.updatedAt,
            })),
        };
    });

    app.post<{ Body: { sessionId: string } }>(
        "/api/v1/sessions/stop",
        async (request, reply) => {
            const { sessionId } = request.body;
            if (!sessionId) {
                return reply
                    .status(400)
                    .send({ error: "Le champ 'sessionId' est requis" });
            }

            await connectionManager.stopSession(sessionId);
            return { success: true, message: `Session ${sessionId} arretee` };
        },
    );
}
