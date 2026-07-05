-- AlterTable
ALTER TABLE "MessageLog" ADD COLUMN     "direction" TEXT NOT NULL DEFAULT 'outgoing',
ADD COLUMN     "from" TEXT;
