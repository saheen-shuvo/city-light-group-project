-- CreateEnum
CREATE TYPE "KnowledgeCategory" AS ENUM ('FAQ', 'SERVICE', 'PROCESS', 'POLICY', 'CONTACT', 'COMPANY', 'OTHER');

-- CreateTable
CREATE TABLE "knowledge_entries" (
    "id" TEXT NOT NULL,
    "category" "KnowledgeCategory" NOT NULL DEFAULT 'FAQ',
    "titleEn" VARCHAR(200),
    "contentEn" VARCHAR(2000),
    "titleBn" VARCHAR(200),
    "contentBn" VARCHAR(2000),
    "keywords" VARCHAR(500),
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "knowledge_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "knowledge_entries_isPublished_category_idx" ON "knowledge_entries"("isPublished", "category");

-- CreateIndex
CREATE INDEX "knowledge_entries_updatedAt_idx" ON "knowledge_entries"("updatedAt");
