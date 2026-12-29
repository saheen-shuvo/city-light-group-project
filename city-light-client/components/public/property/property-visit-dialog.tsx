"use client";

import { useEffect, useState } from "react";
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

  // A link ending in #visit (the chat assistant's) opens the form.
  useEffect(() => {
    const openFromLink = () => {
      if (window.location.hash === "#visit") {
        setIsOpen(true);
      }
    };
    // After the first paint, so hydration is not interrupted.
    const frame = window.requestAnimationFrame(openFromLink);
    window.addEventListener("hashchange", openFromLink);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", openFromLink);
    };
  }, []);

  const changeOpen = (open: boolean) => {
    setIsOpen(open);
    // Otherwise the same link would not open it a second time.
    if (!open && window.location.hash === "#visit") {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search,
      );
    }
  };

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

      <Dialog open={isOpen} onOpenChange={changeOpen}>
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
