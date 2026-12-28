-- CreateEnum
CREATE TYPE "ConstructionPhase" AS ENUM ('ONGOING', 'COMPLETED');

-- CreateTable
CREATE TABLE "construction_statuses" (
    "id" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "phase" "ConstructionPhase" NOT NULL DEFAULT 'ONGOING',
    "summary" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "construction_statuses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "construction_status_stages" (
    "id" TEXT NOT NULL,
    "constructionStatusId" TEXT NOT NULL,
    "stageId" INTEGER NOT NULL,
    "progress" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "construction_status_stages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "construction_statuses_propertyId_key" ON "construction_statuses"("propertyId");

-- CreateIndex
CREATE INDEX "construction_statuses_isPublished_idx" ON "construction_statuses"("isPublished");

-- CreateIndex
CREATE INDEX "construction_statuses_phase_idx" ON "construction_statuses"("phase");

-- CreateIndex
CREATE INDEX "construction_status_stages_constructionStatusId_idx" ON "construction_status_stages"("constructionStatusId");

-- CreateIndex
CREATE UNIQUE INDEX "construction_status_stages_constructionStatusId_stageId_key" ON "construction_status_stages"("constructionStatusId", "stageId");

-- AddForeignKey
ALTER TABLE "construction_statuses" ADD CONSTRAINT "construction_statuses_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "construction_status_stages" ADD CONSTRAINT "construction_status_stages_constructionStatusId_fkey" FOREIGN KEY ("constructionStatusId") REFERENCES "construction_statuses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
