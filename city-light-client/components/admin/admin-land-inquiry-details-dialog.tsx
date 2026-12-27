"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { AdminLandInquiryStatusBadge } from "@/components/admin/admin-land-inquiry-status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useAdminLandInquiry,
  useUpdateAdminLandInquiryStatus,
} from "@/hooks/use-land-inquiry";
import { ApiError } from "@/lib/api-client";
import type { LandInquiryStatus } from "@/lib/land-inquiry-service";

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

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border-b border-border py-3 last:border-b-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-foreground">
        {value}
      </dd>
    </div>
  );
}

export function AdminLandInquiryDetailsDialog({
  inquiryId,
  open,
  onOpenChange,
}: {
  inquiryId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const detailQuery = useAdminLandInquiry(open ? inquiryId : null);
  const updateStatus = useUpdateAdminLandInquiryStatus();
  const [statusOverride, setStatusOverride] =
    useState<LandInquiryStatus | null>(null);
  const [statusError, setStatusError] = useState("");
  const selectedStatus =
    statusOverride ?? detailQuery.data?.status ?? "NEW";

  async function handleStatusChange(status: LandInquiryStatus) {
    if (!inquiryId || status === detailQuery.data?.status) {
      return;
    }

    setStatusError("");
    setStatusOverride(status);

    try {
      const updated = await updateStatus.mutateAsync({
        id: inquiryId,
        status,
      });
      setStatusOverride(updated.status);
      toast.success(`Inquiry status updated to ${status.toLowerCase()}.`);
    } catch (error) {
      setStatusOverride(null);
      setStatusError(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Unable to update the inquiry status.",
      );
    }
  }

  const inquiry = detailQuery.data;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!updateStatus.isPending) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl text-foreground">
            Land inquiry details
          </DialogTitle>
          <DialogDescription>
            Review the submitted land information and update its status.
          </DialogDescription>
        </DialogHeader>

        {detailQuery.isPending && (
          <div
            role="status"
            className="flex items-center gap-2 py-8 text-sm text-muted-foreground"
          >
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            Loading inquiry…
          </div>
        )}

        {detailQuery.isError && (
          <p role="alert" className="text-sm text-destructive">
            Could not load this inquiry.
          </p>
        )}

        {inquiry && (
          <>
            <dl className="rounded-xl border border-border bg-card px-4">
              <DetailRow label="Full name" value={inquiry.fullName} />
              <DetailRow
                label="Property category"
                value={
                  inquiry.propertyCategory === "residential"
                    ? "Residential"
                    : inquiry.propertyCategory
                }
              />
              <DetailRow
                label="Land address"
                value={inquiry.landAddress ?? "Not provided"}
              />
              <DetailRow
                label="Location"
                value={
                  inquiry.location
                    ? locationLabels[inquiry.location]
                    : "Not provided"
                }
              />
              <DetailRow label="Phone" value={inquiry.phone} />
              <DetailRow
                label="Land size (Katha)"
                value={inquiry.landSizeKatha ?? "Not provided"}
              />
              <DetailRow
                label="Email"
                value={inquiry.email ?? "Not provided"}
              />
              <DetailRow
                label="Submission date"
                value={formatDate(inquiry.createdAt)}
              />
            </dl>

            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Current status</p>
                  <div className="mt-2">
                    <AdminLandInquiryStatusBadge status={inquiry.status} />
                  </div>
                </div>
                <label className="text-xs font-medium text-muted-foreground">
                  Update status
                  <select
                    value={selectedStatus}
                    disabled={updateStatus.isPending}
                    onChange={(event) =>
                      void handleStatusChange(
                        event.target.value as LandInquiryStatus,
                      )
                    }
                    className="mt-2 h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-gold disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="NEW">New</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </label>
              </div>

              {updateStatus.isPending && (
                <p role="status" className="mt-3 text-xs text-muted-foreground">
                  Updating status…
                </p>
              )}
              {statusError && (
                <p role="alert" className="mt-3 text-xs text-destructive">
                  {statusError}
                </p>
              )}
            </div>
          </>
        )}

        <div className="flex justify-end border-t border-border pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={updateStatus.isPending}
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
