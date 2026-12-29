"use client";

import { PropertySectionHeading } from "@/components/public/property/property-section-heading";
import {
  formatPropertyAmount,
  formatPropertyDate,
} from "@/lib/property-format";
import { useLocale } from "@/lib/providers/locale-provider";
import type { Property } from "@/lib/types/property.types";

/** Every known fact about the property, once. Unknown facts are left out. */
export function PropertyAtAGlance({ property }: { property: Property }) {
  const { locale, messages } = useLocale();
  const labels = messages.property.labels;
  const fields = messages.property.specifications.fields;
  const amount = (value: string | number | null) =>
    formatPropertyAmount(value, locale);
  const landArea = amount(property.landArea);

  const facts = [
    { label: labels.type, value: messages.property.types[property.type] },
    { label: labels.area, value: amount(property.area) },
    { label: labels.bedrooms, value: amount(property.bedrooms) },
    { label: labels.bathrooms, value: amount(property.bathrooms) },
    {
      label: fields.landArea,
      value: landArea && [landArea, property.landAreaUnit].join(" ").trim(),
    },
    { label: fields.totalFloors, value: amount(property.totalFloors) },
    { label: fields.unitsPerFloor, value: amount(property.unitsPerFloor) },
    { label: fields.totalUnits, value: amount(property.totalUnits) },
    { label: fields.buildingCount, value: amount(property.buildingCount) },
    { label: fields.buildingStructure, value: property.buildingStructure },
    { label: fields.basementArea, value: amount(property.basementArea) },
    { label: fields.parkingCount, value: amount(property.parkingCount) },
    { label: fields.liftCount, value: amount(property.liftCount) },
    { label: fields.staircaseCount, value: amount(property.staircaseCount) },
    { label: fields.designConsultant, value: property.designConsultant },
    {
      label: labels.launchDate,
      value: formatPropertyDate(property.launchDate, locale),
    },
    {
      label: fields.completionDate,
      value: formatPropertyDate(property.completionDate, locale),
    },
  ].filter((fact) => fact.value?.trim());

  return (
    <section
      aria-labelledby="at-a-glance-title"
      className="border-t border-border pt-10"
    >
      <PropertySectionHeading id="at-a-glance-title" title={labels.atAGlance} />

      <dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3 xl:grid-cols-4">
        {facts.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs leading-5 text-muted-foreground">{label}</dt>
            <dd className="mt-1 whitespace-pre-line break-words text-base font-medium leading-6 text-foreground">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
