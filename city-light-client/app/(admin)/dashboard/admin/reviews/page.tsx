"use client";

import { useState } from "react";
import Link from "next/link";
import { ImagePlus, RefreshCw } from "lucide-react";
import { AdminReviewCard } from "@/components/admin/admin-review-card";
import { Button } from "@/components/ui/button";
import { useAdminReviews } from "@/hooks/use-admin-reviews";

const pageSize = 12;

export default function AdminReviewsPage() {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, isFetching, refetch } =
    useAdminReviews({ page, limit: pageSize });

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Admin workspace
          </p>
          <h1 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">
            Customer reviews
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            View uploaded review images, add a new review, or remove a review
            from the database.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isFetching}
            onClick={() => void refetch()}
            className="h-9 border-border text-primary-text"
          >
            <RefreshCw
              aria-hidden="true"
              className={isFetching ? "animate-spin" : undefined}
            />
            {isFetching ? "Refreshing…" : "Refresh"}
          </Button>
          <Link
            href="/dashboard/admin/add-reviews"
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
          >
            <ImagePlus size={16} aria-hidden="true" />
            Add review
          </Link>
        </div>
      </header>

      {data && (
        <p
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs text-muted-foreground shadow-sm"
          aria-live="polite"
        >
          <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />
          {data.meta.total} {data.meta.total === 1 ? "review" : "reviews"}
          {isFetching ? " · Updating…" : ""}
        </p>
      )}

      {isPending && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="animate-pulse overflow-hidden rounded-2xl border border-border/80 bg-card"
            >
              <div className="aspect-[4/3] bg-muted" />
              <div className="flex items-center justify-between gap-3 border-t border-border/70 px-4 py-3.5">
                <div className="space-y-2">
                  <div className="h-2.5 w-24 rounded bg-muted" />
                  <div className="h-3 w-20 rounded bg-muted" />
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="size-9 rounded-lg bg-muted" />
                  <div className="size-9 rounded-lg bg-muted" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isError && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-card p-6 text-sm text-destructive"
        >
          <p>
            Could not load reviews:{" "}
            {error instanceof Error ? error.message : "Please try again."}
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {!isPending && !isError && data?.reviews.length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            No reviews have been added yet.
          </p>
          <Link
            href="/dashboard/admin/add-reviews"
            className="mt-3 inline-block text-sm font-semibold text-primary-text underline-offset-4 hover:underline"
          >
            Add the first review
          </Link>
        </div>
      )}

      {!isPending && !isError && data && data.reviews.length > 0 && (
        <>
          <div className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.reviews.map((review, index) => (
              <AdminReviewCard
                key={review.id}
                review={review}
                index={(page - 1) * pageSize + index + 1}
              />
            ))}
          </div>

          <nav
            aria-label="Admin review pages"
            className="flex items-center justify-center gap-5 pt-2"
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="border-border text-primary-text"
            >
              Previous
            </Button>
            <span className="text-xs text-muted-foreground">
              Page {data.meta.page} of {Math.max(data.meta.totalPages, 1)}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= data.meta.totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="border-border text-primary-text"
            >
              Next
            </Button>
          </nav>
        </>
      )}
    </div>
  );
}
