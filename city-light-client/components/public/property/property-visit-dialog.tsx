"use client";

import { PropertyContactForm } from "@/components/public/property/property-contact-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLocale } from "@/lib/providers/locale-provider";
import type { Property } from "@/lib/types/property.types";

export function PropertyVisitDialog({
  property,
  open,
  onOpenChange,
}: {
  property: Property;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { messages } = useLocale();
  const text = messages.property.visit;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto p-6 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="pr-8 font-serif text-2xl font-normal text-foreground">
            {text.title}
          </DialogTitle>
          <DialogDescription>
            {text.description.replace("{title}", property.title)}
          </DialogDescription>
        </DialogHeader>
        <PropertyContactForm property={property} type="VISIT" />
      </DialogContent>
    </Dialog>
  );
}
