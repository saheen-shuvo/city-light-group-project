"use client";

import { useState } from "react";
import Image from "next/image";
import { CalendarDays, Eye, ImageOff, Trash2, X } from "lucide-react";
import { AdminReviewDeleteDialog } from "@/components/admin/admin-review-delete-dialog";
import PropertyImage from "@/components/public/shared/PropertyImage";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Review } from "@/lib/types/review.types";

interface AdminReviewCardProps {
  review: Review;
  index?: number;
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dhaka",
});

function ReviewCardImage({
  src,
  alt,
  sizes,
}: {
  src: string;
  alt: string;
  sizes: string;
}) {
  const [failed, setFailed] = useState(false);
  const source = src.trim();

  if (!source || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex min-h-[200px] w-full items-center justify-center bg-muted text-muted-foreground"
      >
        <ImageOff size={26} aria-hidden="true" className="opacity-50" />
      </div>
    );
  }

  return (
    <Image
      src={source}
      alt={alt}
      width={800}
      height={800}
      sizes={sizes}
      unoptimized={!source.startsWith("/")}
      onError={() => setFailed(true)}
      className="block h-auto w-full object-contain transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
    />
  );
}

export function AdminReviewCard({ review, index }: AdminReviewCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const formattedDate = dateFormatter.format(new Date(review.createdAt));

  return (
    <>
      <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_10px_30px_rgba(26,42,33,0.05)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-gold/70 hover:shadow-[0_22px_46px_-18px_rgba(26,42,33,0.22)]">
        <button
          type="button"
          onClick={() => setIsPreviewOpen(true)}
          aria-label={`Preview review image${index ? ` ${index}` : ""}`}
          className="relative block w-full cursor-zoom-in overflow-hidden bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          <ReviewCardImage
            src={review.imageUrl}
            alt="Customer review"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary/25 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 flex size-8 translate-y-1 items-center justify-center rounded-full border border-white/50 bg-white/85 text-primary opacity-0 shadow-sm backdrop-blur transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100"
          >
            <Eye size={15} aria-hidden="true" />
          </span>
        </button>

        <div className="flex items-center justify-between gap-3 border-t border-border/70 px-4 py-3.5">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold">
              {index ? `Review #${String(index).padStart(2, "0")}` : "Review"}
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays size={12} aria-hidden="true" />
              {formattedDate}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsPreviewOpen(true)}
              aria-label="View review image"
              title="View review image"
              className="flex size-9 items-center justify-center rounded-lg border border-border bg-background text-primary-text transition-colors hover:border-primary hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Eye size={15} aria-hidden="true" />
            </button>
            <Button
              type="button"
              variant="destructive"
              size="icon"
              onClick={() => setIsDeleting(true)}
              aria-label="Delete review"
              title="Delete review"
              className="size-9 rounded-lg p-0"
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </div>
        </div>
      </article>

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent
          showCloseButton={false}
          className="w-[min(94vw,880px)] max-w-none gap-0 overflow-hidden rounded-2xl border border-border bg-card p-0 text-foreground duration-300 data-open:fade-in-0 data-open:zoom-in-95 data-closed:fade-out-0 data-closed:zoom-out-95 sm:max-w-[880px]"
        >
          <DialogTitle className="sr-only">Review image preview</DialogTitle>
          <DialogDescription className="sr-only">
            Uploaded customer review image. Press Escape or use the close button
            to return to the review list.
          </DialogDescription>

          <div className="relative aspect-[4/3] max-h-[72vh] w-full bg-[linear-gradient(135deg,var(--muted),var(--secondary))] p-3">
            <PropertyImage
              src={review.imageUrl}
              alt="Customer review"
              sizes="94vw"
              imageClassName="object-contain"
              fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-border px-5 py-3.5">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                <CalendarDays size={13} aria-hidden="true" />
                {formattedDate}
              </p>
              <p
                title={review.imageUrl}
                className="mt-0.5 truncate text-[11px] text-muted-foreground"
              >
                {review.imageUrl}
              </p>
            </div>

            <DialogClose
              render={
                <button
                  type="button"
                  aria-label="Close review preview"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-all duration-300 hover:scale-105 hover:border-primary hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                />
              }
            >
              <X size={17} aria-hidden="true" />
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>

      {isDeleting && (
        <AdminReviewDeleteDialog
          review={review}
          open={isDeleting}
          onOpenChange={setIsDeleting}
        />
      )}
    </>
  );
}
