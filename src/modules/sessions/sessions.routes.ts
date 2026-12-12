import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { requireAdmin } from "../auth/auth.guards.js"
import { sessionsController as c } from "./sessions.controller.js"
import {
  adminSessionActionSchema,
  connectSessionSchema,
  createSessionSchema,
  renameSessionSchema,
  sessionEventsSchema,
  sessionIdSchema,
} from "./sessions.schemas.js"

const tags = ["sessions"]

const sessionRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get("/api/v1/sessions", { schema: { tags, summary: "Lister les sessions du tenant" } }, c.list)
  app.post("/api/v1/sessions", { schema: { tags, summary: "Creer une session (et la connecter par defaut)", ...createSessionSchema } }, c.create)
  app.get("/api/v1/sessions/:id", { schema: { tags, summary: "Detail d'une session (avec QR code si en attente)", ...sessionIdSchema } }, c.get)
  app.patch("/api/v1/sessions/:id", { schema: { tags, summary: "Renommer une session", ...renameSessionSchema } }, c.rename)
  app.delete("/api/v1/sessions/:id", { schema: { tags, summary: "Supprimer une session (delie l'appareil)", ...sessionIdSchema } }, c.remove)
  app.get("/api/v1/sessions/:id/qr", { schema: { tags, summary: "QR code ou code d'appairage en attente", ...sessionIdSchema } }, c.qr)
  app.get("/api/v1/sessions/:id/events", { schema: { tags, summary: "Historique des connexions / deconnexions", ...sessionEventsSchema } }, c.events)

  // connect / disconnect (start / stop : anciens noms, conserves pour compatibilite)
  for (const path of ["connect", "start"]) {
    app.post(`/api/v1/sessions/:id/${path}`, { schema: { tags, summary: "Demarrer la connexion", ...connectSessionSchema } }, c.connect)
  }
  for (const path of ["disconnect", "stop"]) {
    app.post(
      `/api/v1/sessions/:id/${path}`,
      { schema: { tags, summary: "Deconnecter (garde la liaison, pas de reconnexion auto)", ...sessionIdSchema } },
      c.disconnect,
    )
  }
  app.post("/api/v1/sessions/:id/logout", { schema: { tags, summary: "Delier l'appareil WhatsApp (il faudra rescanner)", ...sessionIdSchema } }, c.logout)

  // ─── Administration : toutes les sessions ─────────────────────
  const admin = { preHandler: requireAdmin }
  app.get("/api/admin/sessions", { ...admin, schema: { tags: ["admin"], summary: "Toutes les sessions (tous tenants)" } }, c.adminList)
  app.post(
    "/api/admin/sessions/:id/:action",
    { ...admin, schema: { tags: ["admin"], summary: "Connecter / deconnecter / delier n'importe quelle session", ...adminSessionActionSchema } },
    c.adminAct,
  )
}

export default sessionRoutes
