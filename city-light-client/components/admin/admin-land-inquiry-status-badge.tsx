import type { LandInquiryStatus } from "@/lib/land-inquiry-service";

const statusStyles: Record<LandInquiryStatus, string> = {
  NEW: "border-gold/35 bg-gold/10 text-gold",
  CONTACTED: "border-primary/30 bg-primary/10 text-primary-text",
  CLOSED: "border-border bg-muted text-muted-foreground",
};

const statusLabels: Record<LandInquiryStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  CLOSED: "Closed",
};

export function AdminLandInquiryStatusBadge({
  status,
}: {
  status: LandInquiryStatus;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${statusStyles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}
