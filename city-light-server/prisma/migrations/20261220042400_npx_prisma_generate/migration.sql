-- AlterTable
ALTER TABLE "properties" ADD COLUMN     "apartmentSize" DECIMAL(10,2),
ADD COLUMN     "basementArea" DECIMAL(10,2),
ADD COLUMN     "buildingCount" INTEGER,
ADD COLUMN     "buildingStructure" TEXT,
ADD COLUMN     "carpetArea" DECIMAL(10,2),
ADD COLUMN     "completionDate" TIMESTAMP(3),
ADD COLUMN     "designConsultant" TEXT,
ADD COLUMN     "landArea" DECIMAL(10,2),
ADD COLUMN     "landAreaUnit" TEXT DEFAULT 'KATHA',
ADD COLUMN     "landFullLocation" TEXT,
ADD COLUMN     "liftCount" INTEGER,
ADD COLUMN     "parkingCount" INTEGER,
ADD COLUMN     "projectAddress" TEXT,
ADD COLUMN     "staircaseCount" INTEGER,
ADD COLUMN     "totalFloors" INTEGER,
ADD COLUMN     "totalUnits" INTEGER,
ADD COLUMN     "typicalFloorArea" DECIMAL(10,2),
ADD COLUMN     "unitsPerFloor" INTEGER;

-- CreateTable
CREATE TABLE "amenities" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "amenities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "property_amenities" (
    "id" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "amenityId" TEXT NOT NULL,

    CONSTRAINT "property_amenities_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "amenities_name_key" ON "amenities"("name");

-- CreateIndex
CREATE UNIQUE INDEX "amenities_slug_key" ON "amenities"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "property_amenities_propertyId_amenityId_key" ON "property_amenities"("propertyId", "amenityId");

-- AddForeignKey
ALTER TABLE "property_amenities" ADD CONSTRAINT "property_amenities_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "property_amenities" ADD CONSTRAINT "property_amenities_amenityId_fkey" FOREIGN KEY ("amenityId") REFERENCES "amenities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
