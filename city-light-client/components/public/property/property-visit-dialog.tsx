"use client";

import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import { PropertyContactForm } from "@/components/public/property/property-contact-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLocale } from "@/lib/providers/locale-provider";
import type { Property } from "@/lib/types/property.types";

/** "Schedule a visit" button and the form it opens. */
export function PropertyVisit({ property }: { property: Property }) {
  const { messages } = useLocale();
  const text = messages.property.visit;
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setIsOpen(true)}
        className="h-14 w-full rounded-full border-primary-text text-base font-semibold"
      >
        {text.button}
        <CalendarPlus aria-hidden="true" />
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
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
    </>
  );
}
