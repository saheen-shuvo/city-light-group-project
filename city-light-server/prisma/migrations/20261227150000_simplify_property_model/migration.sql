-- Consolidate duplicate location text fields into `address`.
UPDATE "properties"
SET "address" = COALESCE(
    NULLIF(BTRIM("address"), ''),
    NULLIF(BTRIM("projectAddress"), ''),
    NULLIF(BTRIM("landFullLocation"), '')
)
WHERE "address" IS NULL OR BTRIM("address") = '';

-- Consolidate duplicate area fields into `area`.
UPDATE "properties"
SET "area" = COALESCE("area", "apartmentSize", "typicalFloorArea", "carpetArea")
WHERE "area" IS NULL;

-- Move the cover thumbnail to the front of the images array.
UPDATE "properties"
SET "images" = ARRAY["thumbnail"] || COALESCE("images", ARRAY[]::TEXT[])
WHERE "thumbnail" IS NOT NULL
  AND BTRIM("thumbnail") <> ''
  AND NOT ("thumbnail" = ANY(COALESCE("images", ARRAY[]::TEXT[])));

-- Drop duplicate columns.
ALTER TABLE "properties"
DROP COLUMN "projectAddress",
DROP COLUMN "landFullLocation",
DROP COLUMN "apartmentSize",
DROP COLUMN "carpetArea",
DROP COLUMN "typicalFloorArea",
DROP COLUMN "thumbnail";
