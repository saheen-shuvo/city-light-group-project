-- AlterTable
ALTER TABLE "lead_notes" ADD COLUMN     "kind" VARCHAR(8) NOT NULL DEFAULT 'NOTE';

-- AlterTable
ALTER TABLE "sales_leads" ADD COLUMN     "readAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "chat_daily_stats" (
    "day" DATE NOT NULL,
    "metric" VARCHAR(24) NOT NULL,
    "key" VARCHAR(200) NOT NULL DEFAULT '',
    "count" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "chat_daily_stats_pkey" PRIMARY KEY ("day","metric","key")
);

-- CreateTable
CREATE TABLE "unanswered_questions" (
    "hash" CHAR(64) NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "label" VARCHAR(200),
    "lastAskedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "unanswered_questions_pkey" PRIMARY KEY ("hash")
);

-- CreateIndex
CREATE INDEX "unanswered_questions_lastAskedAt_idx" ON "unanswered_questions"("lastAskedAt");

-- CreateIndex
CREATE INDEX "sales_leads_readAt_idx" ON "sales_leads"("readAt");

