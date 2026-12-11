-- Lot 1 : contrat d'API, securite, audit

-- Etats de session normalises
UPDATE "WaSession" SET "status" = 'connecting' WHERE "status" = 'starting';
UPDATE "WaSession" SET "status" = 'qr_required' WHERE "status" = 'qr';
UPDATE "WaSession" SET "status" = 'failed' WHERE "status" = 'logged_out';

-- Statut de traitement des messages
UPDATE "Message" SET "status" = 'processing' WHERE "status" = 'sending';

-- Abonnements webhooks : nouveaux noms d'evenements
UPDATE "Webhook" SET "events" = ARRAY(
  SELECT DISTINCT e FROM unnest(
    array_replace(array_replace(array_replace("events", 'message.sent', 'message.status'), 'message.delivered', 'message.status'), 'message.read', 'message.status')
  ) AS e
);

-- AlterTable
ALTER TABLE "WaSession" ALTER COLUMN "status" SET DEFAULT 'created';

-- AlterTable
ALTER TABLE "Webhook" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "WebhookDelivery" ADD COLUMN "eventId" TEXT;
UPDATE "WebhookDelivery" SET "eventId" = COALESCE("payload"->>'id', "id");
ALTER TABLE "WebhookDelivery" ALTER COLUMN "eventId" SET NOT NULL;

-- CreateTable
CREATE TABLE "SessionEvent" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SessionEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT,
    "actorType" TEXT NOT NULL,
    "actorId" TEXT,
    "action" TEXT NOT NULL,
    "targetType" TEXT,
    "targetId" TEXT,
    "metadata" JSONB,
    "ip" TEXT,
    "requestId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SessionEvent_sessionId_createdAt_idx" ON "SessionEvent"("sessionId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_tenantId_createdAt_idx" ON "AuditLog"("tenantId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_action_idx" ON "AuditLog"("action");

-- CreateIndex
CREATE INDEX "WebhookDelivery_eventId_idx" ON "WebhookDelivery"("eventId");

-- AddForeignKey
ALTER TABLE "SessionEvent" ADD CONSTRAINT "SessionEvent_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "WaSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

