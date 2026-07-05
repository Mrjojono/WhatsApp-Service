import type { FastifyInstance } from "fastify";
import { prisma } from "../../lib/prisma.js";

export default async function contactRoutes(app: FastifyInstance) {
    // ─── Lister les contacts du tenant ──────────────────────────
    app.get("/api/v1/contacts", async (request) => {
        const tenantId = request.tenantId!;
        const contacts = await prisma.contact.findMany({
            where: { tenantId },
            orderBy: { name: "asc" },
            select: {
                id: true,
                name: true,
                phone: true,
                createdAt: true,
            },
        });
        return { contacts };
    });

    // ─── Créer un contact ───────────────────────────────────────
    app.post<{ Body: { name: string; phone: string } }>(
        "/api/v1/contacts",
        async (request, reply) => {
            const tenantId = request.tenantId!;
            const { name, phone } = request.body;

            if (!name || !phone) {
                return reply
                    .status(400)
                    .send({
                        error: "Les champs 'name' et 'phone' sont requis",
                    });
            }

            const cleanPhone = phone.replace(/[^0-9]/g, "");
            if (!cleanPhone) {
                return reply
                    .status(400)
                    .send({ error: "Numéro de téléphone invalide" });
            }

            const existing = await prisma.contact.findUnique({
                where: { tenantId_phone: { tenantId, phone: cleanPhone } },
            });

            if (existing) {
                // Mise à jour du nom si le numéro existe déjà
                const updated = await prisma.contact.update({
                    where: { id: existing.id },
                    data: { name },
                });
                return { success: true, contact: updated };
            }

            const contact = await prisma.contact.create({
                data: { tenantId, name, phone: cleanPhone },
            });

            return { success: true, contact };
        },
    );

    // ─── Supprimer un contact ───────────────────────────────────
    app.delete<{ Params: { id: string } }>(
        "/api/v1/contacts/:id",
        async (request, reply) => {
            const tenantId = request.tenantId!;
            const { id } = request.params;

            const contact = await prisma.contact.findUnique({ where: { id } });
            if (!contact || contact.tenantId !== tenantId) {
                return reply.status(404).send({ error: "Contact introuvable" });
            }

            await prisma.contact.delete({ where: { id } });
            return { success: true };
        },
    );

    // ─── Chercher un contact par nom ────────────────────────────
    app.get<{ Querystring: { q: string } }>(
        "/api/v1/contacts/search",
        async (request) => {
            const tenantId = request.tenantId!;
            const { q } = request.query;

            if (!q) {
                return { contacts: [] };
            }

            const contacts = await prisma.contact.findMany({
                where: {
                    tenantId,
                    OR: [
                        { name: { contains: q, mode: "insensitive" } },
                        { phone: { contains: q } },
                    ],
                },
                orderBy: { name: "asc" },
                take: 10,
            });

            return { contacts };
        },
    );
}
