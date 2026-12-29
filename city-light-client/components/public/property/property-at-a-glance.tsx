"use client";

import {
  Bath,
  BedDouble,
  Building2,
  CalendarCheck,
  CalendarDays,
  LandPlot,
  Layers,
  Layers3,
  MapPin,
  Ruler,
  Tag,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  formatPropertyAmount,
  formatPropertyDate,
  getPropertyLocation,
} from "@/lib/property-format";
import type { Property } from "@/lib/types/property.types";
import { useLocale } from "@/lib/providers/locale-provider";

interface PropertyAtAGlanceProps {
  property: Property;
}

export function PropertyAtAGlance({ property }: PropertyAtAGlanceProps) {
  const { locale, messages } = useLocale();
  const labels = messages.property.labels;
  const price = formatPropertyAmount(property.price, locale);
  const area = formatPropertyAmount(property.area, locale);
  const location = getPropertyLocation(property);
  const listedOn = formatPropertyDate(property.createdAt, locale);

  const fields = messages.property.specifications.fields;
  const formatCount = (value: number | null) =>
    value === null
      ? undefined
      : new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-BD").format(value);
  const landArea = formatPropertyAmount(property.landArea, locale);
  const rows = [
    {
      label: labels.type,
      value: messages.property.types[property.type],
      icon: Building2,
    },
    {
      label: labels.category,
      value: property.category.name,
      icon: Layers,
    },
    {
      label: labels.bedrooms,
      value: formatCount(property.bedrooms),
      icon: BedDouble,
    },
    {
      label: labels.bathrooms,
      value: formatCount(property.bathrooms),
      icon: Bath,
    },
    {
      label: labels.area,
      value: area ?? undefined,
      icon: Ruler,
    },
    {
      label: fields.landArea,
      value: landArea
        ? [landArea, property.landAreaUnit?.trim()].filter(Boolean).join(" ")
        : undefined,
      icon: LandPlot,
    },
    {
      label: fields.totalFloors,
      value: formatCount(property.totalFloors),
      icon: Layers3,
    },
    {
      label: labels.location,
      value: location || undefined,
      icon: MapPin,
    },
    {
      label: labels.launchDate,
      value: formatPropertyDate(property.launchDate, locale) ?? undefined,
      icon: CalendarDays,
    },
    {
      label: fields.completionDate,
      value: formatPropertyDate(property.completionDate, locale) ?? undefined,
      icon: CalendarCheck,
    },
    {
      label: labels.listed,
      value: listedOn ?? undefined,
      icon: CalendarDays,
    },
  ].filter(
    (row): row is { label: string; value: string; icon: LucideIcon } =>
      Boolean(row.value),
  );

  return (
    <aside
      aria-labelledby="at-a-glance-title"
      className="min-w-0 rounded-[6px] border border-border bg-card p-6 shadow-xl"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary-text">
            {labels.price}
          </p>
          <p className="mt-2 font-serif text-3xl leading-none text-foreground">
            {price ?? labels.onRequest}
          </p>
        </div>
        <Badge
          variant="outline"
          className="h-6 shrink-0 rounded-full border-primary/30 bg-primary/5 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-text"
        >
          {messages.property.statuses[property.status]}
        </Badge>
      </div>

      <h2
        id="at-a-glance-title"
        className="mt-6 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground"
      >
        {labels.atAGlance}
      </h2>

      <dl className="mt-3 divide-y divide-border border-t border-border">
        {rows.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-start justify-between gap-4 py-3">
            <dt className="inline-flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
              <Icon size={15} className="text-primary-text" aria-hidden="true" />
              {label}
            </dt>
            <dd className="min-w-0 max-w-[62%] break-words text-right text-sm font-medium text-foreground">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      {property.isFeatured ? (
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-text">
          <Tag size={12} aria-hidden="true" />
          {labels.featuredListing}
        </p>
      ) : null}
    </aside>
  );
}
