"use client";

import { PropertyContactForm } from "@/components/public/property/property-contact-form";
import { formatPropertyAmount } from "@/lib/property-format";
import { useLocale } from "@/lib/providers/locale-provider";
import type { Property } from "@/lib/types/property.types";

export function PropertyInquiryForm({ property }: { property: Property }) {
  const { locale, messages } = useLocale();
  const { inquiry, labels } = messages.property;
  const price = formatPropertyAmount(property.price, locale);

  return (
    <section
      id="inquiry"
      aria-labelledby="inquiry-title"
      className="min-w-0 scroll-mt-28 rounded-[6px] border border-border bg-card p-6"
    >
      <p className="text-xs text-muted-foreground">{labels.price}</p>
      <p className="mt-1 font-serif text-2xl leading-tight text-foreground">
        {price ?? labels.onRequest}
      </p>

      <h2
        id="inquiry-title"
        className="mb-4 mt-5 border-t border-border pt-5 text-base font-semibold text-foreground"
      >
        {inquiry.title}
      </h2>

      <PropertyContactForm property={property} type="INTEREST" />
    </section>
  );
}
