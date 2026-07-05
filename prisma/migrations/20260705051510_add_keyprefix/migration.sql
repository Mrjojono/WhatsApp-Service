-- AlterTable
ALTER TABLE "ApiKey" ADD COLUMN     "keyPrefix" TEXT;

-- CreateIndex
CREATE INDEX "ApiKey_keyPrefix_active_idx" ON "ApiKey"("keyPrefix", "active");
