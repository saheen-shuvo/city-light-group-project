"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { AdminLandInquiryStatusBadge } from "@/components/admin/admin-land-inquiry-status-badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUpdateAdminPropertyInquiryStatus } from "@/hooks/use-property-inquiry";
import {
  formatInquiryDate,
  inquiryTypeLabels,
} from "@/lib/property-inquiry-format";
import type {
  PropertyInquiry,
  PropertyInquiryStatus,
} from "@/lib/property-inquiry-service";

const linkClassName = "text-primary-text underline underline-offset-4";

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-b border-border py-3 last:border-b-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 whitespace-pre-line break-words text-sm font-medium text-foreground">
        {children}
      </dd>
    </div>
  );
}

export function AdminPropertyInquiryDetailsDialog({
  inquiry,
  onClose,
}: {
  inquiry: PropertyInquiry;
  onClose: () => void;
}) {
  const updateStatus = useUpdateAdminPropertyInquiryStatus();
  const status = updateStatus.isPending
    ? updateStatus.variables.status
    : (updateStatus.data?.status ?? inquiry.status);

  function handleStatusChange(nextStatus: PropertyInquiryStatus) {
    updateStatus.mutate(
      { id: inquiry.id, status: nextStatus },
      {
        onSuccess: () =>
          toast.success(
            `Inquiry status updated to ${nextStatus.toLowerCase()}.`,
          ),
      },
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl text-foreground">
            {inquiryTypeLabels[inquiry.type]}
          </DialogTitle>
          <DialogDescription>
            Review the request and update its follow-up status.
          </DialogDescription>
        </DialogHeader>

        <dl className="rounded-xl border border-border bg-card px-4">
          <DetailRow label="Property">
            {inquiry.property ? (
              <Link
                href={`/en/properties/${encodeURIComponent(inquiry.property.slug)}`}
                target="_blank"
                className={linkClassName}
              >
                {inquiry.property.title}
              </Link>
            ) : (
              "Property deleted"
            )}
          </DetailRow>
          {inquiry.preferredDate ? (
            <DetailRow label="Preferred visit (Dhaka time)">
              {formatInquiryDate(inquiry.preferredDate)}
            </DetailRow>
          ) : null}
          <DetailRow label="Full name">{inquiry.fullName}</DetailRow>
          <DetailRow label="Phone">
            <a href={`tel:${inquiry.phone}`} className={linkClassName}>
              {inquiry.phone}
            </a>
          </DetailRow>
          <DetailRow label="Email">
            <a href={`mailto:${inquiry.email}`} className={linkClassName}>
              {inquiry.email}
            </a>
          </DetailRow>
          <DetailRow label="Message">
            {inquiry.message ?? "Not provided"}
          </DetailRow>
          <DetailRow label="Submitted (Dhaka time)">
            {formatInquiryDate(inquiry.createdAt)}
          </DetailRow>
        </dl>

        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between gap-4">
            <AdminLandInquiryStatusBadge status={status} />
            <label className="text-xs font-medium text-muted-foreground">
              Update status
              <select
                value={status}
                disabled={updateStatus.isPending}
                onChange={(event) =>
                  handleStatusChange(
                    event.target.value as PropertyInquiryStatus,
                  )
                }
                className="mt-2 block h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-gold disabled:opacity-60"
              >
                <option value="NEW">New</option>
                <option value="CONTACTED">Contacted</option>
                <option value="CLOSED">Closed</option>
              </select>
            </label>
          </div>
          {updateStatus.isError ? (
            <p role="alert" className="mt-3 text-xs text-destructive">
              {updateStatus.error.message}
            </p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
