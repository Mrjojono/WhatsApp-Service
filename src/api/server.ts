import path from "path";
import { fileURLToPath } from "url";
import Fastify from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import fastifyStatic from "@fastify/static";

import authPlugin from "./plugin/auth.js";
import messageRoutes from "./routes/messages.js";
import sessionRoutes from "./routes/sessions.js";
import adminRoutes from "./routes/admin.js";
import webhookRoutes from "./routes/webhooks.js";
import preferenceRoutes from "./routes/preferences.js"
import contactRoutes from "./routes/contacts.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BUILD_DIR = path.join(__dirname, "..", "..", "frontend", "build");

export async function buildServer() {
    const app = Fastify({
        logger: {
            transport: {
                target: "pino-pretty",
                options: {
                    translateTime: "HH:MM:ss.l",
                    ignore: "pid,hostname,reqId,req,res,responseTime",
                    messageFormat:
                        "{req.method} {req.url} {res.statusCode} {responseTime}ms",
                    colorize: true,
                },
            },
            level: "warn",
        },
    });

    // Logs minimalistes façon Next.js pour les requêtes HTTP
    app.addHook("onResponse", (request, reply, done) => {
        const method = request.method;
        const url = request.url;
        const status = reply.statusCode;
        const time = reply.elapsedTime.toFixed(0);
        const color =
            status >= 400
                ? "\x1b[31m"
                : status >= 300
                  ? "\x1b[33m"
                  : "\x1b[32m";
        console.log(
            `  ${color}${method}\x1b[0m ${url} ${color}${status}\x1b[0m ${time}ms`,
        );
        done();
    });

    await app.register(cors, { origin: true });

    await app.register(rateLimit, {
        max: 100,
        timeWindow: "1 minute",
        keyGenerator: (request) => {
            // Rate limiting par cle API (prefixe) si disponible, sinon IP
            const key = request.headers["x-api-key"] as string | undefined
            return key ? key.slice(0, 16) : request.ip
        },
    });

    // ── API routes (en premier pour priorite) ────────────────────
    await app.register(authPlugin);
    await app.register(messageRoutes);
    await app.register(sessionRoutes);
    await app.register(adminRoutes);
    await app.register(webhookRoutes);
    await app.register(preferenceRoutes);
    await app.register(contactRoutes);

    app.get("/health", async () => ({
        status: "ok",
        uptime: process.uptime(),
    }));

    // ── Fichiers statiques (Svelte) ──────────────────────────────
    const buildExists = await import("fs")
        .then((fs) => fs.promises.stat(BUILD_DIR))
        .then(() => true)
        .catch(() => false);

    if (buildExists) {
        await app.register(fastifyStatic, {
            root: BUILD_DIR,
            prefix: "/",
            wildcard: true,
            setHeaders(res, filePath) {
                if (filePath.includes("/_app/")) {
                    res.setHeader(
                        "Cache-Control",
                        "public, max-age=31536000, immutable",
                    );
                }
            },
        });

        // Clean URLs : /dashboard → dashboard.html, /docs → docs.html, etc.
        app.setNotFoundHandler(async (request, reply) => {
            if (request.url.startsWith("/api/")) {
                return reply
                    .status(404)
                    .send({ error: "Route API introuvable" });
            }
            const urlPath = new URL(request.url, "http://localhost").pathname;
            const htmlPath = urlPath === "/" ? "index.html" : `${urlPath.slice(1)}.html`;
            try {
                return await reply.sendFile(htmlPath);
            } catch {
                return reply.sendFile("404.html");
            }
        });
    }

    return app;
}
