"use client";

import { PropertyContactForm } from "@/components/public/property/property-contact-form";
import { PropertyCardHeading } from "@/components/public/property/property-section-heading";
import { useLocale } from "@/lib/providers/locale-provider";
import type { Property } from "@/lib/types/property.types";

export function PropertyInquiryForm({ property }: { property: Property }) {
  const { messages } = useLocale();

  return (
    <section
      id="inquiry"
      aria-labelledby="inquiry-title"
      className="min-w-0 scroll-mt-28 rounded-xl border border-border bg-card p-5 sm:p-7"
    >
      <div className="mb-6">
        <PropertyCardHeading
          id="inquiry-title"
          title={messages.property.inquiry.title}
        />
      </div>

      <PropertyContactForm property={property} type="INTEREST" />
    </section>
  );
}
