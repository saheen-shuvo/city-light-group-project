-- CreateEnum
CREATE TYPE "LandInquiryStatus" AS ENUM ('NEW', 'CONTACTED', 'CLOSED');

-- CreateTable
CREATE TABLE "land_inquiries" (
    "id" TEXT NOT NULL,
    "fullName" VARCHAR(120) NOT NULL,
    "propertyCategory" VARCHAR(32) NOT NULL,
    "landAddress" VARCHAR(500),
    "location" VARCHAR(64),
    "phone" VARCHAR(32) NOT NULL,
    "landSizeKatha" DECIMAL(10,2),
    "email" VARCHAR(254),
    "status" "LandInquiryStatus" NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "land_inquiries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "land_inquiries_status_createdAt_idx" ON "land_inquiries"("status", "createdAt");

-- CreateIndex
CREATE INDEX "land_inquiries_createdAt_idx" ON "land_inquiries"("createdAt");
