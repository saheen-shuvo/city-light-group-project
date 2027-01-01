"use client";

import Link from "next/link";
import {
  ArrowUpDown,
  ArrowUpRight,
  Banknote,
  Bath,
  BedDouble,
  Building,
  Building2,
  CalendarCheck,
  CalendarDays,
  CarFront,
  CircleDot,
  DoorOpen,
  FileDown,
  Footprints,
  Home,
  LandPlot,
  Layers,
  LayoutGrid,
  MapPin,
  MapPinned,
  PencilRuler,
  Ruler,
  Tag,
  Warehouse,
} from "lucide-react";
import { PropertyCardHeading } from "@/components/public/property/property-section-heading";
import { buttonVariants } from "@/components/ui/button";
import {
  formatPropertyAmount,
  formatPropertyDate,
  formatPropertyLabel,
  getPropertyStructuredLocation,
  localizedTermName,
} from "@/lib/property-format";
import { useLocale } from "@/lib/providers/locale-provider";
import type { Property } from "@/lib/types/property.types";
import { cn } from "@/lib/utils";

/** Every known fact about the property, once. Unknown facts are left out. */
export function PropertyAtAGlance({
  property,
  hasConstructionStatus,
}: {
  property: Property;
  hasConstructionStatus: boolean;
}) {
  const { locale, messages } = useLocale();
  const { labels, media, brochure, statuses, types } = messages.property;
  const fields = messages.property.specifications.fields;
  const amount = (value: string | number | null) =>
    formatPropertyAmount(value, locale);
  const landArea = amount(property.landArea);
  const landAreaUnit = property.landAreaUnit === "KATHA"
    ? messages.listing.katha
    : formatPropertyLabel(property.landAreaUnit ?? "");
  const brochureUrl = property.brochureUrl?.trim();

  const facts = [
    {
      icon: Banknote,
      label: labels.price,
      value: amount(property.price) ?? labels.onRequest,
    },
    { icon: MapPin, label: labels.address, value: property.address },
    {
      icon: MapPinned,
      label: media.location,
      value: getPropertyStructuredLocation(property),
    },
    { icon: Home, label: labels.type, value: types[property.type] },
    { icon: Tag, label: labels.category, value: localizedTermName(property.category, messages.property.categoryNames, locale) },
    { icon: CircleDot, label: labels.status, value: statuses[property.status] },
    {
      icon: LandPlot,
      label: fields.landArea,
      value: landArea && `${landArea} ${landAreaUnit}`.trim(),
    },
    { icon: Ruler, label: labels.area, value: amount(property.area) },
    { icon: BedDouble, label: labels.bedrooms, value: amount(property.bedrooms) },
    { icon: Bath, label: labels.bathrooms, value: amount(property.bathrooms) },
    {
      icon: Building2,
      label: fields.buildingCount,
      value: amount(property.buildingCount),
    },
    {
      icon: Layers,
      label: fields.totalFloors,
      value: amount(property.totalFloors),
    },
    {
      icon: LayoutGrid,
      label: fields.unitsPerFloor,
      value: amount(property.unitsPerFloor),
    },
    {
      icon: DoorOpen,
      label: fields.totalUnits,
      value: amount(property.totalUnits),
    },
    {
      icon: Building,
      label: fields.buildingStructure,
      value: property.buildingStructure,
    },
    {
      icon: Warehouse,
      label: fields.basementArea,
      value: amount(property.basementArea),
    },
    {
      icon: CarFront,
      label: fields.parkingCount,
      value: amount(property.parkingCount),
    },
    {
      icon: ArrowUpDown,
      label: fields.liftCount,
      value: amount(property.liftCount),
    },
    {
      icon: Footprints,
      label: fields.staircaseCount,
      value: amount(property.staircaseCount),
    },
    {
      icon: PencilRuler,
      label: fields.designConsultant,
      value: property.designConsultant,
    },
    {
      icon: CalendarDays,
      label: labels.launchDate,
      value: formatPropertyDate(property.launchDate, locale),
    },
    {
      icon: CalendarCheck,
      label: fields.completionDate,
      value: formatPropertyDate(property.completionDate, locale),
    },
  ].filter((fact) => fact.value?.trim());

  return (
    <section
      aria-labelledby="at-a-glance-title"
      className="rounded-xl border border-border bg-card p-5 sm:p-7"
    >
      <PropertyCardHeading id="at-a-glance-title" title={labels.atAGlance} />

      <dl className="mt-6 divide-y divide-border overflow-hidden rounded-lg border border-border text-sm leading-6">
        {facts.map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="grid grid-cols-[minmax(0,11fr)_minmax(0,12fr)] divide-x divide-border"
          >
            <dt className="flex items-center gap-2.5 bg-muted/50 px-3 py-2.5 text-muted-foreground sm:px-4">
              <Icon size={16} className="shrink-0 text-gold" aria-hidden="true" />
              <span className="min-w-0 break-words">{label}</span>
            </dt>
            <dd className="flex min-w-0 items-center px-3 py-2.5 font-medium text-foreground sm:px-4">
              <span className="min-w-0 whitespace-pre-line break-words">
                {value}
              </span>
            </dd>
          </div>
        ))}
      </dl>

      {hasConstructionStatus || brochureUrl ? (
        <div className="mt-6 flex flex-wrap gap-3">
          {hasConstructionStatus ? (
            <Link
              href={`/${locale}/construction-status/${encodeURIComponent(property.slug)}`}
              className={cn(
                buttonVariants(),
                "h-11 rounded-full px-5 font-semibold",
              )}
            >
              {messages.constructionStatusPage.heading}
              <ArrowUpRight aria-hidden="true" />
            </Link>
          ) : null}
          {brochureUrl ? (
            <a
              href={brochureUrl}
              download={`${property.slug}-brochure.pdf`}
              target="_blank"
              rel="noreferrer"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-11 rounded-full px-5 font-semibold",
              )}
            >
              <FileDown aria-hidden="true" />
              {brochure.download}
            </a>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
