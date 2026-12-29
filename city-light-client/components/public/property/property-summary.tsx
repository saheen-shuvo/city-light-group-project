"use client";

import { useState } from "react";
import {
  Building2,
  CalendarDays,
  CalendarPlus,
  FileDown,
  MapPin,
} from "lucide-react";
import { PropertyVisitDialog } from "@/components/public/property/property-visit-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  formatPropertyDate,
  getPropertyLocation,
} from "@/lib/property-format";
import type { Property } from "@/lib/types/property.types";
import { useLocale } from "@/lib/providers/locale-provider";

interface PropertySummaryProps {
  property: Property;
}

export function PropertySummary({ property }: PropertySummaryProps) {
  const { locale, messages } = useLocale();
  const [isVisitOpen, setIsVisitOpen] = useState(false);
  const brochureUrl = property.brochureUrl?.trim();
  const location = getPropertyLocation(property);
  const listedOn = formatPropertyDate(property.createdAt, locale);

  return (
    <header className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant="secondary"
          className="h-6 rounded-full px-3 text-[10px] font-semibold uppercase tracking-[0.16em]"
        >
          {messages.property.statuses[property.status]}
        </Badge>
        <Badge
          variant="outline"
          className="h-6 rounded-full border-primary/30 bg-primary/5 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-text"
        >
          {messages.property.types[property.type]}
        </Badge>
        {property.isFeatured ? (
          <Badge className="h-6 rounded-full px-3 text-[10px] font-semibold uppercase tracking-[0.16em]">
            {messages.propertyCard.featured}
          </Badge>
        ) : null}
      </div>

      <h1 className="mt-5 max-w-4xl font-serif text-[clamp(2.2rem,5vw,4rem)] leading-[1.04] tracking-[-0.035em] text-foreground">
        {property.title}
      </h1>

      <div className="mt-5 flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
        {location ? (
          <span className="inline-flex max-w-full min-w-0 items-center gap-2">
            <MapPin size={16} className="shrink-0 text-primary-text" aria-hidden="true" />
            <span className="break-words">{location}</span>
          </span>
        ) : null}
        <span className="inline-flex max-w-full min-w-0 items-center gap-2">
          <Building2 size={16} className="shrink-0 text-primary-text" aria-hidden="true" />
          <span className="break-words">{property.category.name}</span>
        </span>
        {listedOn ? (
          <span className="inline-flex max-w-full min-w-0 items-center gap-2">
            <CalendarDays
              size={16}
              className="shrink-0 text-primary-text"
              aria-hidden="true"
            />
            {messages.property.listed} {listedOn}
          </span>
        ) : null}
      </div>

      <p className="mt-7 max-w-3xl whitespace-pre-line text-[15px] leading-8 text-muted-foreground">
        {property.description}
      </p>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button
          type="button"
          onClick={() => setIsVisitOpen(true)}
          className="h-11 px-5 font-semibold"
        >
          <CalendarPlus aria-hidden="true" />
          {messages.property.visit.button}
        </Button>
        {brochureUrl ? (
          <a
            href={brochureUrl}
            download={`${property.slug}-brochure.pdf`}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({
              variant: "outline",
              className: "h-11 px-5 font-semibold",
            })}
          >
            <FileDown aria-hidden="true" />
            {messages.property.brochure.download}
          </a>
        ) : null}
      </div>

      <PropertyVisitDialog
        property={property}
        open={isVisitOpen}
        onOpenChange={setIsVisitOpen}
      />
    </header>
  );
}
