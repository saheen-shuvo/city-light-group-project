"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLocale } from "@/lib/providers/locale-provider";

interface PropertyLightboxProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  images: string[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  /** Image description with {title} and {number}. Defaults to a photo. */
  altTemplate?: string;
  /** Show the stored file, so that zooming keeps small print readable. */
  originalSize?: boolean;
}

const controlClassName =
  "absolute top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/85 text-foreground backdrop-blur transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function PropertyLightbox({
  open,
  onOpenChange,
  title,
  images,
  activeIndex,
  onActiveIndexChange,
  altTemplate,
  originalSize = false,
}: PropertyLightboxProps) {
  const { messages } = useLocale();
  const text = messages.property.gallery;
  const total = images.length;

  useEffect(() => {
    if (!open || total < 2) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onActiveIndexChange((activeIndex - 1 + total) % total);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        onActiveIndexChange((activeIndex + 1) % total);
      }
    };

    // Capture phase: the dialog stops arrow keys from bubbling to the window.
    window.addEventListener("keydown", handleKeyDown, true);

    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [activeIndex, onActiveIndexChange, open, total]);

  if (total === 0) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] w-[min(96vw,1180px)] max-w-none gap-0 overflow-y-auto border border-border bg-background p-0 text-foreground sm:max-w-6xl">
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 pr-14">
          <div className="min-w-0">
            <DialogTitle className="truncate font-serif text-lg font-normal text-foreground">
              {title}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {text.galleryDescription}
            </DialogDescription>
          </div>
          <p
            className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground"
            aria-live="polite"
          >
            {activeIndex + 1} / {total}
          </p>
        </div>

        <div className="relative h-[52vh] w-full bg-muted sm:h-[68vh]">
          <PropertyImage
            src={images[activeIndex]}
            alt={(altTemplate ?? text.photo)
              .replace("{title}", title)
              .replace("{number}", String(activeIndex + 1))}
            sizes="(min-width: 1200px) 1150px, 96vw"
            quality={82}
            original={originalSize}
            imageClassName="object-contain"
            fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
          />

          {total > 1 ? (
            <>
              <button
                type="button"
                aria-label={text.previousPhoto}
                onClick={() =>
                  onActiveIndexChange((activeIndex - 1 + total) % total)
                }
                className={`${controlClassName} left-3 sm:left-5`}
              >
                <ChevronLeft size={22} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={text.nextPhoto}
                onClick={() => onActiveIndexChange((activeIndex + 1) % total)}
                className={`${controlClassName} right-3 sm:right-5`}
              >
                <ChevronRight size={22} aria-hidden="true" />
              </button>
            </>
          ) : null}
        </div>

        {total > 1 ? (
          <div className="flex gap-2 overflow-x-auto border-t border-border p-3">
            {images.map((source, index) => (
              <button
                key={source}
                type="button"
                aria-label={text.viewPhoto.replace("{number}", String(index + 1))}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => onActiveIndexChange(index)}
                className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-[6px] border bg-muted transition-opacity ${
                  index === activeIndex
                    ? "border-primary opacity-100"
                    : "border-border opacity-60 hover:opacity-100"
                }`}
              >
                <PropertyImage
                  src={source}
                  alt=""
                  sizes="96px"
                  imageClassName="object-contain"
                  fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
                />
              </button>
            ))}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
