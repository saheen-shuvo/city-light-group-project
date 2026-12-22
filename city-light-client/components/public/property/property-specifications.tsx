"use client";

import { Check } from "lucide-react";
import { PropertySectionHeading } from "@/components/public/property/property-section-heading";
import {
  formatPropertyAmount,
  formatPropertyDate,
  getPropertyAmenities,
} from "@/lib/property-format";
import type { Property } from "@/lib/types/property.types";
import { useLocale } from "@/lib/providers/locale-provider";

interface PropertySpecificationsProps {
  property: Property;
}

type SpecificationRow = {
  label: string;
  value: string | undefined;
};

function formatInteger(
  value: number | null | undefined,
  locale: "en" | "bn",
): string | undefined {
  if (value === null || value === undefined) {
    return undefined;
  }

  return new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-BD").format(
    value,
  );
}

function formatNullableText(value: string | null | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function formatAreaWithUnit(
  value: string | null | undefined,
  unit: string | null | undefined,
  locale: "en" | "bn",
) {
  const formatted = formatPropertyAmount(value, locale);

  if (!formatted) {
    return undefined;
  }

  const resolvedUnit = formatNullableText(unit);
  return resolvedUnit ? `${formatted} ${resolvedUnit}` : formatted;
}

function SpecificationCard({
  title,
  description,
  rows,
}: {
  title: string;
  description: string;
  rows: SpecificationRow[];
}) {
  if (rows.length === 0) {
    return null;
  }

  return (
    <article className="min-w-0 rounded-[6px] border border-border bg-card p-6">
      <h3 className="font-serif text-xl leading-tight text-foreground">
        {title}
      </h3>
      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      <dl className="mt-5 divide-y divide-border border-t border-border">
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid gap-1 py-3 sm:grid-cols-[minmax(140px,0.85fr)_minmax(0,1.15fr)] sm:gap-4"
          >
            <dt className="text-sm text-muted-foreground">{row.label}</dt>
            <dd className="min-w-0 whitespace-pre-line break-words text-sm font-medium text-foreground sm:text-right">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

export function PropertySpecifications({
  property,
}: PropertySpecificationsProps) {
  const { locale, messages } = useLocale();
  const text = messages.property.specifications;
  const fields = text.fields;

  const projectRows: SpecificationRow[] = [
    {
      label: fields.projectAddress,
      value: formatNullableText(property.projectAddress),
    },
    {
      label: fields.landFullLocation,
      value: formatNullableText(property.landFullLocation),
    },
    {
      label: fields.designConsultant,
      value: formatNullableText(property.designConsultant),
    },
    {
      label: fields.completionDate,
      value: formatPropertyDate(property.completionDate, locale) ?? undefined,
    },
  ].filter((row): row is { label: string; value: string } =>
    Boolean(row.value),
  );

  const buildingRows: SpecificationRow[] = [
    {
      label: fields.landArea,
      value: formatAreaWithUnit(
        property.landArea,
        property.landAreaUnit,
        locale,
      ),
    },
    {
      label: fields.buildingCount,
      value: formatInteger(property.buildingCount, locale),
    },
    {
      label: fields.totalFloors,
      value: formatInteger(property.totalFloors, locale),
    },
    {
      label: fields.buildingStructure,
      value: formatNullableText(property.buildingStructure),
    },
    {
      label: fields.basementArea,
      value: formatPropertyAmount(property.basementArea, locale) ?? undefined,
    },
    {
      label: fields.typicalFloorArea,
      value:
        formatPropertyAmount(property.typicalFloorArea, locale) ?? undefined,
    },
    {
      label: fields.parkingCount,
      value: formatInteger(property.parkingCount, locale),
    },
    {
      label: fields.liftCount,
      value: formatInteger(property.liftCount, locale),
    },
    {
      label: fields.staircaseCount,
      value: formatInteger(property.staircaseCount, locale),
    },
  ].filter((row): row is { label: string; value: string } =>
    Boolean(row.value),
  );

  const apartmentRows: SpecificationRow[] = [
    {
      label: fields.apartmentSize,
      value:
        formatPropertyAmount(property.apartmentSize, locale) ?? undefined,
    },
    {
      label: fields.carpetArea,
      value: formatPropertyAmount(property.carpetArea, locale) ?? undefined,
    },
    {
      label: fields.unitsPerFloor,
      value: formatInteger(property.unitsPerFloor, locale),
    },
    {
      label: fields.totalUnits,
      value: formatInteger(property.totalUnits, locale),
    },
    {
      label: fields.bedrooms,
      value: formatInteger(property.bedrooms, locale),
    },
    {
      label: fields.bathrooms,
      value: formatInteger(property.bathrooms, locale),
    },
  ].filter((row): row is { label: string; value: string } =>
    Boolean(row.value),
  );

  const hasAnySpecifications =
    projectRows.length > 0 ||
    buildingRows.length > 0 ||
    apartmentRows.length > 0;

  if (!hasAnySpecifications) {
    return null;
  }

  return (
    <section
      aria-labelledby="property-specifications-title"
      className="border-t border-border pt-10"
    >
      <PropertySectionHeading
        id="property-specifications-title"
        eyebrow={text.eyebrow}
        title={text.title}
        description={text.description}
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <SpecificationCard
          title={text.project.title}
          description={text.project.description}
          rows={projectRows}
        />
        <SpecificationCard
          title={text.building.title}
          description={text.building.description}
          rows={buildingRows}
        />
        <SpecificationCard
          title={text.apartment.title}
          description={text.apartment.description}
          rows={apartmentRows}
        />
      </div>
    </section>
  );
}

export function PropertyAmenities({ property }: PropertySpecificationsProps) {
  const { messages } = useLocale();
  const text = messages.property.specifications.amenities;
  const amenities = getPropertyAmenities(property);

  if (amenities.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="property-amenities-title"
      className="border-t border-border pt-10"
    >
      <PropertySectionHeading
        id="property-amenities-title"
        eyebrow={text.eyebrow}
        title={text.title}
        description={text.description}
      />

      <ul className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {amenities.map((amenity) => (
          <li
            key={amenity.id}
            className="flex min-w-0 items-center gap-2.5 rounded-[6px] border border-border bg-card px-4 py-3 text-sm text-foreground"
          >
            <span
              aria-hidden="true"
              className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary-text"
            >
              <Check size={13} strokeWidth={2} />
            </span>
            <span className="break-words">{amenity.name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
