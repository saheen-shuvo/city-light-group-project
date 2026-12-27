-- CreateEnum
CREATE TYPE "PersonKind" AS ENUM ('CHAIRMAN', 'DIRECTOR', 'EMPLOYEE');

-- CreateEnum
CREATE TYPE "DepartmentName" AS ENUM ('FINANCE', 'ACCOUNTS', 'IT', 'STAFF');

-- CreateTable
CREATE TABLE "company_profile" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "legalName" TEXT,
    "motto" TEXT,
    "vision" TEXT,
    "establishedYear" INTEGER,
    "about" TEXT,
    "address" TEXT,
    "email" TEXT,
    "phones" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "mapUrl" TEXT,
    "instagramUrl" TEXT,
    "linkedinUrl" TEXT,
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "company_profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "people" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "kind" "PersonKind" NOT NULL,
    "name" TEXT NOT NULL,
    "position" TEXT,
    "department" "DepartmentName",
    "employeeId" TEXT,
    "bio" TEXT,
    "speech" TEXT,
    "image" TEXT,
    "signatureImage" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "linkedin" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "people_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "company_profile_slug_key" ON "company_profile"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "people_slug_key" ON "people"("slug");

-- CreateIndex
CREATE INDEX "people_kind_idx" ON "people"("kind");

-- CreateIndex
CREATE INDEX "people_isPublic_idx" ON "people"("isPublic");

-- CreateIndex
CREATE INDEX "people_kind_displayOrder_idx" ON "people"("kind", "displayOrder");
