"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Eye,
  Loader2,
  MapPin,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import PropertyImage from "@/components/public/shared/PropertyImage";
import { ConstructionStatusForm } from "@/components/admin/construction-status-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useAdminConstructionStatus,
  useDeleteAdminConstructionStatus,
} from "@/hooks/use-admin-construction-status";
import { ApiError } from "@/lib/api-client";
import {
  fillConstructionTemplate,
  formatConstructionDate,
  formatConstructionNumber,
  formatConstructionPercent,
  padConstructionStageNumber,
} from "@/lib/construction-format";
import { formatLocationLabel } from "@/lib/property-format";
import type {
  AdminConstructionStatusListItem,
  ConstructionStageStatus,
} from "@/lib/types/construction-status.types";

interface AdminConstructionStatusCardProps {
  item: AdminConstructionStatusListItem;
}

const stageStatusStyles: Record<
  ConstructionStageStatus,
  { bar: string; label: string }
> = {
  completed: {
    bar: "bg-emerald-600 dark:bg-emerald-400",
    label: "text-emerald-700 dark:text-emerald-300",
  },
  "in-progress": {
    bar: "bg-gold",
    label: "text-gold",
  },
  pending: {
    bar: "bg-muted-foreground/30",
    label: "text-muted-foreground",
  },
};

const stageStatusLabels: Record<ConstructionStageStatus, string> = {
  completed: "Completed",
  "in-progress": "In progress",
  pending: "Pending",
};

export function AdminConstructionStatusCard({
  item,
}: AdminConstructionStatusCardProps) {
  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const detailQuery = useAdminConstructionStatus(
    viewOpen || editOpen ? item.id : null,
  );
  const deleteMutation = useDeleteAdminConstructionStatus();
  const detail = detailQuery.data;

  const location =
    [item.property.address?.trim(), formatLocationLabel(item.property.location)]
      .filter(Boolean)
      .join(", ") || formatLocationLabel(item.property.location);

  async function handleDelete() {
    setDeleteError("");

    try {
      await deleteMutation.mutateAsync(item.id);
      toast.success("Construction status deleted.");
      setDeleteOpen(false);
    } catch (error) {
      setDeleteError(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Unable to delete the construction status. Please try again.",
      );
    }
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
        <PropertyImage
          src={item.property.coverImage}
          alt={item.property.title}
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          imageClassName="object-cover"
          fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
        />
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] backdrop-blur ${
            item.phase === "COMPLETED"
              ? "bg-emerald-600/90 text-white"
              : "bg-background/90 text-foreground"
          }`}
        >
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${
              item.phase === "COMPLETED" ? "bg-white" : "bg-gold"
            }`}
          />
          {item.phase === "COMPLETED" ? "Completed" : "Ongoing"}
        </span>
        <span
          className={`absolute right-3 top-3 inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] backdrop-blur ${
            item.isPublished
              ? "bg-background/90 text-primary-text"
              : "bg-background/90 text-muted-foreground"
          }`}
        >
          {item.isPublished ? "Published" : "Draft"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-start gap-1.5 text-xs leading-5 text-muted-foreground">
          <MapPin
            size={13}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-gold"
          />
          <span>{location || "—"}</span>
        </p>
        <h2 className="mt-1.5 font-serif text-xl leading-snug text-foreground">
          {item.property.title}
        </h2>

        <div className="mt-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Overall progress
            </span>
            <span className="font-serif text-2xl leading-none text-foreground">
              {formatConstructionPercent(item.progress, "en")}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label={`${item.property.title} overall progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={item.progress}
            className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-primary-text"
              style={{ width: `${item.progress}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {fillConstructionTemplate(
              "{completed} of {total} works completed",
              {
                completed: formatConstructionNumber(item.completed, "en"),
                total: formatConstructionNumber(item.total, "en"),
              },
            )}
            {item.inProgress > 0
              ? ` · ${formatConstructionNumber(item.inProgress, "en")} in progress`
              : ""}
          </p>
        </div>

        <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <CalendarDays
            size={12}
            aria-hidden="true"
            className="shrink-0 text-gold"
          />
          Updated {formatConstructionDate(item.updatedAt, "en")}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setViewOpen(true)}
            className="h-9 flex-1 border-border text-primary-text"
          >
            <Eye aria-hidden="true" />
            View
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setEditOpen(true)}
            className="h-9 flex-1 border-border text-primary-text"
          >
            <Pencil aria-hidden="true" />
            Edit
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setDeleteError("");
              setDeleteOpen(true);
            }}
            aria-label={`Delete construction status for ${item.property.title}`}
            className="h-9 border-border text-destructive hover:text-destructive"
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </div>

        {item.isPublished ? (
          <Link
            href={`/en/construction-status/${encodeURIComponent(item.property.slug)}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 text-center text-[11px] font-semibold text-primary-text underline-offset-4 hover:underline"
          >
            Open public construction status
          </Link>
        ) : null}
      </div>

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-foreground">
              {item.property.title}
            </DialogTitle>
            <DialogDescription>
              Construction status details, stage progress, and public
              publication settings.
            </DialogDescription>
          </DialogHeader>

          {detailQuery.isPending ? (
            <div className="space-y-3">
              <div className="h-28 animate-pulse rounded-lg bg-muted" />
              <div className="h-40 animate-pulse rounded-lg bg-muted" />
            </div>
          ) : detailQuery.isError ? (
            <div className="rounded-lg border border-destructive/30 bg-card p-4 text-sm text-destructive">
              Could not load construction status:{" "}
              {detailQuery.error instanceof Error
                ? detailQuery.error.message
                : "Please try again."}{" "}
              <button
                type="button"
                onClick={() => void detailQuery.refetch()}
                className="font-semibold underline underline-offset-4"
              >
                Retry
              </button>
            </div>
          ) : detail ? (
            <div className="space-y-5">
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-border p-3">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Overall
                  </dt>
                  <dd className="mt-1 font-serif text-2xl text-foreground">
                    {formatConstructionPercent(detail.progress, "en")}
                  </dd>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Completed
                  </dt>
                  <dd className="mt-1 font-serif text-2xl text-emerald-700 dark:text-emerald-300">
                    {formatConstructionNumber(detail.completed, "en")}
                  </dd>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    In progress
                  </dt>
                  <dd className="mt-1 font-serif text-2xl text-gold">
                    {formatConstructionNumber(detail.inProgress, "en")}
                  </dd>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Pending
                  </dt>
                  <dd className="mt-1 font-serif text-2xl text-muted-foreground">
                    {formatConstructionNumber(detail.pending, "en")}
                  </dd>
                </div>
              </dl>

              <div className="rounded-lg border border-border bg-background/50 p-4 text-sm">
                <p className="text-xs text-muted-foreground">
                  Phase:{" "}
                  <span className="font-semibold text-foreground">
                    {detail.phase === "COMPLETED" ? "Completed" : "Ongoing"}
                  </span>{" "}
                  · Publication:{" "}
                  <span className="font-semibold text-foreground">
                    {detail.isPublished ? "Published" : "Draft"}
                  </span>
                  {detail.property.completionDate
                    ? ` · Target ${formatConstructionDate(detail.property.completionDate, "en")}`
                    : ""}
                </p>
                {detail.summary ? (
                  <p className="mt-2 leading-6 text-foreground/80">
                    {detail.summary}
                  </p>
                ) : null}
              </div>

              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Stage progress
                </h3>
                <ol className="mt-3 grid gap-2.5 md:grid-cols-2">
                  {detail.stages.map((stage) => {
                    const styles = stageStatusStyles[stage.status];

                    return (
                      <li
                        key={stage.stageId}
                        className="rounded-lg border border-border p-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-xs font-medium leading-5 text-foreground">
                            <span className="mr-1.5 tabular-nums text-muted-foreground">
                              {padConstructionStageNumber(stage.stageId, "en")}
                            </span>
                            {stage.name.en}
                          </p>
                          <span
                            className={`shrink-0 text-[11px] font-semibold tabular-nums ${styles.label}`}
                          >
                            {formatConstructionPercent(stage.progress, "en")}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                          <div
                            className={`h-full rounded-full ${styles.bar}`}
                            style={{ width: `${stage.progress}%` }}
                          />
                        </div>
                        <p className={`mt-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${styles.label}`}>
                          {stageStatusLabels[stage.status]}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-foreground">
              Edit construction status
            </DialogTitle>
            <DialogDescription>
              Update construction progress for {item.property.title}. The
              linked property stays unchanged.
            </DialogDescription>
          </DialogHeader>

          {detailQuery.isPending ? (
            <div className="space-y-3">
              <div className="h-20 animate-pulse rounded-lg bg-muted" />
              <div className="h-56 animate-pulse rounded-lg bg-muted" />
            </div>
          ) : detailQuery.isError ? (
            <div className="rounded-lg border border-destructive/30 bg-card p-4 text-sm text-destructive">
              Could not load construction status:{" "}
              {detailQuery.error instanceof Error
                ? detailQuery.error.message
                : "Please try again."}{" "}
              <button
                type="button"
                onClick={() => void detailQuery.refetch()}
                className="font-semibold underline underline-offset-4"
              >
                Retry
              </button>
            </div>
          ) : detail ? (
            <ConstructionStatusForm
              key={detail.id}
              constructionStatus={detail}
              onCancel={() => setEditOpen(false)}
              onSaved={() => setEditOpen(false)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-foreground">
              Delete construction status?
            </DialogTitle>
            <DialogDescription>
              This removes the construction progress for{" "}
              {item.property.title}. The property itself and its public page
              stay available.
            </DialogDescription>
          </DialogHeader>

          {deleteError ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              {deleteError}
            </p>
          ) : null}

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              disabled={deleteMutation.isPending}
              className="border-border"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => void handleDelete()}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? (
                <Loader2 aria-hidden="true" className="animate-spin" />
              ) : (
                <Trash2 aria-hidden="true" />
              )}
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </article>
  );
}
