-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "processingMs" INTEGER;

-- CreateTable
CREATE TABLE "Conversation" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "chatId" TEXT NOT NULL,
    "pushName" TEXT,
    "lastMessageId" TEXT NOT NULL,
    "lastMessageAt" TIMESTAMP(3) NOT NULL,
    "lastDirection" TEXT NOT NULL,
    "lastType" TEXT NOT NULL,
    "lastBody" TEXT NOT NULL,
    "lastStatus" TEXT NOT NULL,
    "unanswered" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Conversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UsageDaily" (
    "tenantId" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "messagesSent" INTEGER NOT NULL DEFAULT 0,
    "messagesReceived" INTEGER NOT NULL DEFAULT 0,
    "messagesFailed" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "UsageDaily_pkey" PRIMARY KEY ("tenantId","day")
);

-- CreateIndex
CREATE INDEX "Conversation_tenantId_lastMessageAt_idx" ON "Conversation"("tenantId", "lastMessageAt");

-- CreateIndex
CREATE UNIQUE INDEX "Conversation_tenantId_chatId_key" ON "Conversation"("tenantId", "chatId");

-- AddForeignKey
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsageDaily" ADD CONSTRAINT "UsageDaily_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ─── Remplissage initial a partir de l'historique existant ──────────
-- (les dates Prisma sont stockees en UTC : "createdAt"::date est le jour UTC)

-- Duree de traitement des messages deja envoyes
UPDATE "Message"
SET "processingMs" = GREATEST(0, (EXTRACT(EPOCH FROM ("sentAt" - COALESCE("scheduledAt", "createdAt"))) * 1000)::int)
WHERE "direction" = 'outgoing' AND "sentAt" IS NOT NULL;

-- Compteurs de consommation par jour
INSERT INTO "UsageDaily" ("tenantId", "day", "messagesSent", "messagesReceived", "messagesFailed")
SELECT "tenantId", "createdAt"::date,
  COUNT(*) FILTER (WHERE "direction" = 'outgoing' AND "status" IN ('sent', 'delivered', 'read')),
  COUNT(*) FILTER (WHERE "direction" = 'incoming'),
  COUNT(*) FILTER (WHERE "status" = 'failed')
FROM "Message"
GROUP BY 1, 2;

-- Conversations : dernier message visible par correspondant
INSERT INTO "Conversation" ("id", "tenantId", "chatId", "pushName", "lastMessageId", "lastMessageAt",
  "lastDirection", "lastType", "lastBody", "lastStatus", "unanswered", "updatedAt")
SELECT 'conv_' || md5(last."tenantId" || ':' || last."chatId"), last."tenantId", last."chatId",
  (SELECT p."pushName" FROM "Message" p
    WHERE p."tenantId" = last."tenantId" AND p."chatId" = last."chatId" AND p."pushName" IS NOT NULL
    ORDER BY p."createdAt" DESC LIMIT 1),
  last."id", last."createdAt", last."direction", last."type", last."body", last."status",
  (SELECT COUNT(*) FROM "Message" i
    WHERE i."tenantId" = last."tenantId" AND i."chatId" = last."chatId" AND i."direction" = 'incoming'
      AND i."createdAt" > COALESCE((SELECT MAX(o."createdAt") FROM "Message" o
        WHERE o."tenantId" = last."tenantId" AND o."chatId" = last."chatId" AND o."direction" = 'outgoing'
          AND o."status" NOT IN ('scheduled', 'cancelled')), 'epoch'))::int,
  NOW()
FROM (
  SELECT DISTINCT ON ("tenantId", "chatId") *
  FROM "Message"
  WHERE "status" NOT IN ('scheduled', 'cancelled')
  ORDER BY "tenantId", "chatId", "createdAt" DESC
) last;
