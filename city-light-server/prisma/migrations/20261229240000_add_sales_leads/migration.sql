-- CreateEnum
CREATE TYPE "LeadType" AS ENUM ('PROPERTY_ENQUIRY', 'SITE_VISIT', 'CONSULTATION', 'LANDOWNER', 'SUPPORT');

-- CreateEnum
CREATE TYPE "LeadStatus" AS ENUM ('NEW', 'CONTACTED', 'IN_PROGRESS', 'CLOSED');

-- CreateTable
CREATE TABLE "sales_leads" (
    "id" TEXT NOT NULL,
    "type" "LeadType" NOT NULL,
    "status" "LeadStatus" NOT NULL DEFAULT 'NEW',
    "fullName" VARCHAR(80) NOT NULL,
    "phone" VARCHAR(20) NOT NULL,
    "email" VARCHAR(254),
    "locale" VARCHAR(2) NOT NULL,
    "message" VARCHAR(1000),
    "requirements" VARCHAR(500),
    "preferredDate" DATE,
    "propertyId" TEXT,
    "propertyTitle" TEXT,
    "visitorId" TEXT,
    "assignedToId" TEXT,
    "followUpAt" DATE,
    "consentVersion" VARCHAR(20) NOT NULL,
    "consentedAt" TIMESTAMP(3) NOT NULL,
    "openKey" CHAR(64),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sales_leads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lead_notes" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "authorName" VARCHAR(255) NOT NULL,
    "body" VARCHAR(2000) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lead_notes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sales_leads_openKey_key" ON "sales_leads"("openKey");

-- CreateIndex
CREATE INDEX "sales_leads_status_createdAt_idx" ON "sales_leads"("status", "createdAt");

-- CreateIndex
CREATE INDEX "sales_leads_createdAt_idx" ON "sales_leads"("createdAt");

-- CreateIndex
CREATE INDEX "sales_leads_assignedToId_idx" ON "sales_leads"("assignedToId");

-- CreateIndex
CREATE INDEX "sales_leads_followUpAt_idx" ON "sales_leads"("followUpAt");

-- CreateIndex
CREATE INDEX "sales_leads_updatedAt_idx" ON "sales_leads"("updatedAt");

-- CreateIndex
CREATE INDEX "sales_leads_visitorId_idx" ON "sales_leads"("visitorId");

-- CreateIndex
CREATE INDEX "lead_notes_leadId_createdAt_idx" ON "lead_notes"("leadId", "createdAt");

-- AddForeignKey
ALTER TABLE "sales_leads" ADD CONSTRAINT "sales_leads_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "properties"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_leads" ADD CONSTRAINT "sales_leads_visitorId_fkey" FOREIGN KEY ("visitorId") REFERENCES "chat_visitors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_leads" ADD CONSTRAINT "sales_leads_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lead_notes" ADD CONSTRAINT "lead_notes_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "sales_leads"("id") ON DELETE CASCADE ON UPDATE CASCADE;

