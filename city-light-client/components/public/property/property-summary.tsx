"use client";

import { useState } from "react";
import { CalendarPlus, FileDown, MapPin } from "lucide-react";
import { PropertyVisitDialog } from "@/components/public/property/property-visit-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { getPropertyLocation } from "@/lib/property-format";
import type { Property } from "@/lib/types/property.types";
import { useLocale } from "@/lib/providers/locale-provider";

interface PropertySummaryProps {
  property: Property;
}

export function PropertySummary({ property }: PropertySummaryProps) {
  const { messages } = useLocale();
  const [isVisitOpen, setIsVisitOpen] = useState(false);
  const brochureUrl = property.brochureUrl?.trim();
  const location = getPropertyLocation(property);

  return (
    <header className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
        {messages.property.statuses[property.status]}
        <span aria-hidden="true" className="mx-2">
          ·
        </span>
        {property.category.name}
      </p>

      <h1 className="mt-3 max-w-4xl font-serif text-[clamp(2.1rem,4.4vw,3.4rem)] leading-[1.08] tracking-[-0.03em] text-foreground">
        {property.title}
      </h1>

      {location ? (
        <p className="mt-4 flex min-w-0 items-start gap-2 text-base leading-6 text-muted-foreground">
          <MapPin size={17} className="mt-1 shrink-0 text-gold" aria-hidden="true" />
          <span className="min-w-0 break-words">{location}</span>
        </p>
      ) : null}

      <p className="mt-6 max-w-3xl whitespace-pre-line text-base leading-8 text-muted-foreground">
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
