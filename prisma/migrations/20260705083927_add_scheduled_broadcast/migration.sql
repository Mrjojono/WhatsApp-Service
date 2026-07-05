-- AlterTable
ALTER TABLE "MessageLog" ADD COLUMN     "broadcastId" TEXT,
ADD COLUMN     "scheduledAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "MessageLog_tenantId_direction_status_idx" ON "MessageLog"("tenantId", "direction", "status");

-- CreateIndex
CREATE INDEX "MessageLog_tenantId_broadcastId_idx" ON "MessageLog"("tenantId", "broadcastId");
