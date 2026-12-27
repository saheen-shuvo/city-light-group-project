"use client";

import { useState } from "react";
import { Eye, RefreshCw } from "lucide-react";
import { AdminLandInquiryDetailsDialog } from "@/components/admin/admin-land-inquiry-details-dialog";
import { AdminLandInquiryStatusBadge } from "@/components/admin/admin-land-inquiry-status-badge";
import { Button } from "@/components/ui/button";
import { useAdminLandInquiries } from "@/hooks/use-land-inquiry";
import type {
  LandInquiry,
  LandInquiryStatus,
} from "@/lib/land-inquiry-service";

const pageSize = 10;

const locationLabels = {
  "mirpur-12": "Mirpur 12",
  pallabi: "Pallabi",
  "sagufta-housing": "Sagufta Housing, Mirpur, Pallabi",
  "uttara-sector-17": "Uttara Sector 17",
} as const;

function formatDate(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-BD", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

function formatLandSize(value: string | null) {
  return value ?? "—";
}

export default function AdminLandInquiriesPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<LandInquiryStatus | "">("");
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(
    null,
  );
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const filters = {
    page,
    limit: pageSize,
    ...(status ? { status } : {}),
  };
  const { data, isPending, isError, error, isFetching, refetch } =
    useAdminLandInquiries(filters);

  function openDetails(inquiry: LandInquiry) {
    setSelectedInquiryId(inquiry.id);
    setIsDetailsOpen(true);
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Admin workspace
          </p>
          <h1 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">
            Land inquiries
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            Review land-owner inquiries and update their follow-up status.
          </p>
        </div>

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
      </header>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-end sm:justify-between">
        <label className="text-xs font-medium text-muted-foreground">
          Status
          <select
            value={status}
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value as LandInquiryStatus | "");
            }}
            className="mt-2 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-gold sm:w-52"
          >
            <option value="">All statuses</option>
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="CLOSED">Closed</option>
          </select>
        </label>

        {data && (
          <p
            className="text-xs text-muted-foreground"
            aria-live="polite"
          >
            {data.meta.total}{" "}
            {data.meta.total === 1 ? "inquiry" : "inquiries"}
            {isFetching ? " · Updating…" : ""}
          </p>
        )}
      </div>

      {isPending && (
        <div
          role="status"
          className="overflow-hidden rounded-xl border border-border bg-card"
        >
          <div className="animate-pulse">
            <div className="h-12 border-b border-border bg-muted/60" />
            {Array.from({ length: pageSize }, (_, index) => (
              <div
                key={index}
                className="grid grid-cols-7 gap-4 border-b border-border px-4 py-4 last:border-b-0"
              >
                {Array.from({ length: 7 }, (_, column) => (
                  <div
                    key={column}
                    className="h-3 rounded bg-muted"
                    aria-hidden="true"
                  />
                ))}
              </div>
            ))}
          </div>
          <span className="sr-only">Loading land inquiries…</span>
        </div>
      )}

      {isError && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-card p-6 text-sm text-destructive"
        >
          <p>
            Could not load land inquiries:{" "}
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

      {!isPending && !isError && data?.inquiries.length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            No land inquiries match this filter.
          </p>
        </div>
      )}

      {!isPending && !isError && data && data.inquiries.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-[900px] text-left">
              <thead className="border-b border-border bg-muted/40">
                <tr>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                    Name
                  </th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                    Phone
                  </th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                    Location
                  </th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                    Land Size (Katha)
                  </th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                    Submission Date
                  </th>
                  <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                    Status
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.inquiries.map((inquiry) => (
                  <tr
                    key={inquiry.id}
                    className="border-b border-border last:border-b-0 hover:bg-muted/30"
                  >
                    <td className="px-4 py-4 text-sm font-medium text-foreground">
                      {inquiry.fullName}
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {inquiry.phone}
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {inquiry.location
                        ? locationLabels[inquiry.location]
                        : "—"}
                    </td>
                    <td className="px-4 py-4 text-sm tabular-nums text-muted-foreground">
                      {formatLandSize(inquiry.landSizeKatha)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm text-muted-foreground">
                      {formatDate(inquiry.createdAt)}
                    </td>
                    <td className="px-4 py-4">
                      <AdminLandInquiryStatusBadge status={inquiry.status} />
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openDetails(inquiry)}
                        className="h-9 border-border text-primary-text"
                      >
                        <Eye size={15} aria-hidden="true" />
                        View details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <nav
            aria-label="Admin land inquiry pages"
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

      <AdminLandInquiryDetailsDialog
        inquiryId={selectedInquiryId}
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
      />
    </div>
  );
}
