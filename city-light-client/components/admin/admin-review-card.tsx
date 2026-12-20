"use client";

import { useState } from "react";
import { CalendarDays, Trash2 } from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import { Button } from "@/components/ui/button";
import { AdminReviewDeleteDialog } from "@/components/admin/admin-review-delete-dialog";
import type { Review } from "@/lib/types/review.types";

interface AdminReviewCardProps {
  review: Review;
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dhaka",
});

export function AdminReviewCard({ review }: AdminReviewCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  return (
    <>
      <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-[0_8px_28px_rgba(26,42,33,0.045)]">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <PropertyImage
            src={review.imageUrl}
            alt="Customer review"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            imageClassName="object-contain"
            fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
          />
        </div>

        <div className="flex flex-1 flex-col p-5">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarDays size={13} aria-hidden="true" />
            {dateFormatter.format(new Date(review.createdAt))}
          </p>

          <p className="mt-3 break-all rounded bg-secondary px-2 py-1.5 text-[11px] text-muted-foreground">
            {review.imageUrl}
          </p>

          <div className="mt-auto flex border-t border-border pt-4">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setIsDeleting(true)}
              className="h-9"
            >
              <Trash2 aria-hidden="true" />
              Delete
            </Button>
          </div>
        </div>
      </article>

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
