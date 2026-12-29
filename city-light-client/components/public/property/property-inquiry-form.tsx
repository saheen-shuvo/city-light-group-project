"use client";

import { PropertyContactForm } from "@/components/public/property/property-contact-form";
import { useLocale } from "@/lib/providers/locale-provider";
import type { Property } from "@/lib/types/property.types";

export function PropertyInquiryForm({ property }: { property: Property }) {
  const { messages } = useLocale();
  const text = messages.property.inquiry;

  return (
    <section
      id="inquiry"
      aria-labelledby="inquiry-title"
      className="min-w-0 scroll-mt-28 rounded-[6px] border border-border bg-card p-6 shadow-xl"
    >
      <span className="block h-1 w-12 rounded-full bg-primary" aria-hidden="true" />
      <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary-text">
        {text.eyebrow}
      </p>
      <h2
        id="inquiry-title"
        className="mt-2 font-serif text-2xl leading-tight text-foreground"
      >
        {text.title}
      </h2>
      <p className="mb-6 mt-2 text-sm leading-6 text-muted-foreground">
        {text.description}
      </p>

      <PropertyContactForm property={property} type="INTEREST" />
    </section>
  );
}
