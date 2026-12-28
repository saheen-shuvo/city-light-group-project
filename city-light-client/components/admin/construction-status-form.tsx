"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Plus, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useAdminConstructionStatusOptions,
  useCreateAdminConstructionStatus,
  useUpdateAdminConstructionStatus,
} from "@/hooks/use-admin-construction-status";
import { ApiError } from "@/lib/api-client";
import { getPropertyLocation } from "@/lib/property-format";
import type {
  AdminConstructionStatusDetail,
  ConstructionPhase,
  ConstructionStageDefinition,
} from "@/lib/types/construction-status.types";

interface ConstructionStatusFormProps {
  constructionStatus?: AdminConstructionStatusDetail;
  onCancel?: () => void;
  onSaved?: (status: AdminConstructionStatusDetail) => void;
}

const fieldClassName =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none transition-colors focus:border-gold focus:ring-3 focus:ring-gold/15 disabled:cursor-not-allowed disabled:opacity-60";

const textareaClassName =
  "min-h-28 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-gold focus:ring-3 focus:ring-gold/15 disabled:cursor-not-allowed disabled:opacity-60";

const clampProgress = (value: number) =>
  Math.min(100, Math.max(0, Math.round(Number.isFinite(value) ? value : 0)));

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="border-b border-border pb-3">
      <h3 className="font-serif text-lg text-foreground">{title}</h3>
      {description ? (
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  );
}

function buildInitialProgress(
  constructionStatus?: AdminConstructionStatusDetail,
): Record<number, number> {
  if (!constructionStatus) {
    return {};
  }

  return Object.fromEntries(
    constructionStatus.stages.map((stage) => [stage.stageId, stage.progress]),
  );
}

export function ConstructionStatusForm({
  constructionStatus,
  onCancel,
  onSaved,
}: ConstructionStatusFormProps) {
  const isEditing = Boolean(constructionStatus);
  const optionsQuery = useAdminConstructionStatusOptions();
  const createMutation = useCreateAdminConstructionStatus();
  const updateMutation = useUpdateAdminConstructionStatus();

  const stages: ConstructionStageDefinition[] =
    optionsQuery.data?.stages ??
    constructionStatus?.stages.map((stage) => ({
      id: stage.stageId,
      name: stage.name,
    })) ??
    [];

  const availableProperties = (optionsQuery.data?.properties ?? []).filter(
    (property) => property.constructionStatusId === null,
  );

  const [propertyId, setPropertyId] = useState("");
  const editingPropertyLocation = constructionStatus
    ? getPropertyLocation(constructionStatus.property)
    : "";
  const [phase, setPhase] = useState<ConstructionPhase>(
    constructionStatus?.phase ?? "ONGOING",
  );
  const [summary, setSummary] = useState(constructionStatus?.summary ?? "");
  const [isPublished, setIsPublished] = useState(
    constructionStatus?.isPublished ?? true,
  );
  const [progressByStage, setProgressByStage] = useState<Record<number, number>>(
    () => buildInitialProgress(constructionStatus),
  );
  const [formError, setFormError] = useState("");
  const [createdStatus, setCreatedStatus] = useState<{
    title: string;
    slug: string;
  } | null>(null);

  const isSaving = createMutation.isPending || updateMutation.isPending;
  const progressValues = stages.map((stage) =>
    clampProgress(progressByStage[stage.id] ?? 0),
  );
  const overallProgress =
    progressValues.length > 0
      ? Math.round(
          progressValues.reduce((total, value) => total + value, 0) /
            progressValues.length,
        )
      : 0;
  const completedCount = progressValues.filter((value) => value >= 100).length;
  const inProgressCount = progressValues.filter(
    (value) => value > 0 && value < 100,
  ).length;

  function updateStageProgress(stageId: number, rawValue: number) {
    setProgressByStage((current) => ({
      ...current,
      [stageId]: clampProgress(rawValue),
    }));
  }

  function resetForm() {
    setPropertyId("");
    setPhase("ONGOING");
    setSummary("");
    setIsPublished(true);
    setProgressByStage({});
    setFormError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setCreatedStatus(null);

    if (!isEditing && !propertyId) {
      setFormError("Select a property to add a construction status.");
      return;
    }

    if (stages.length === 0) {
      setFormError("Construction stages are not available yet. Please retry.");
      return;
    }

    const stagePayload = stages.map((stage) => ({
      stageId: stage.id,
      progress: clampProgress(progressByStage[stage.id] ?? 0),
    }));
    const sharedPayload = {
      phase,
      summary: summary.trim() ? summary.trim() : null,
      isPublished,
      stages: stagePayload,
    };

    try {
      if (constructionStatus) {
        const updated = await updateMutation.mutateAsync({
          id: constructionStatus.id,
          payload: sharedPayload,
        });
        toast.success("Construction status updated.");
        onSaved?.(updated);
        return;
      }

      const created = await createMutation.mutateAsync({
        propertyId,
        ...sharedPayload,
      });
      toast.success("Construction status added.");
      onSaved?.(created);

      if (!onSaved) {
        setCreatedStatus({
          title: created.property.title,
          slug: created.property.slug,
        });
        resetForm();
      }
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Unable to save the construction status. Please try again.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7" noValidate>
      {createdStatus ? (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-xl border border-emerald-600/30 bg-emerald-600/5 p-4 text-sm sm:flex-row sm:items-center sm:justify-between dark:border-emerald-400/30 dark:bg-emerald-400/10"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              size={18}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-300"
            />
            <p className="text-foreground">
              Construction status added for{" "}
              <span className="font-semibold">{createdStatus.title}</span>.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link
              href="/dashboard/admin/construction-status"
              className="text-xs font-semibold text-primary-text underline underline-offset-4"
            >
              View construction statuses
            </Link>
            <Link
              href={`/en/construction-status/${encodeURIComponent(createdStatus.slug)}`}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-primary-text underline underline-offset-4"
            >
              Open public page
            </Link>
          </div>
        </div>
      ) : null}

      {formError ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {formError}
        </p>
      ) : null}

      <div className="space-y-4">
        <SectionHeading
          title="Project"
          description="Choose the property this construction update belongs to. Each property can have one construction status."
        />

        {isEditing && constructionStatus ? (
          <div className="rounded-lg border border-border bg-background/60 p-4">
            <p className="text-sm font-medium text-foreground">
              {constructionStatus.property.title}
            </p>
            {editingPropertyLocation ? (
              <p className="mt-1 text-xs text-muted-foreground">
                {editingPropertyLocation}
              </p>
            ) : null}
          </div>
        ) : optionsQuery.isPending ? (
          <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
        ) : optionsQuery.isError ? (
          <div className="rounded-lg border border-destructive/30 bg-card px-4 py-3 text-sm text-destructive">
            Could not load properties:{" "}
            {optionsQuery.error instanceof Error
              ? optionsQuery.error.message
              : "Please try again."}{" "}
            <button
              type="button"
              onClick={() => void optionsQuery.refetch()}
              className="font-semibold underline underline-offset-4"
            >
              Retry
            </button>
          </div>
        ) : availableProperties.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-background/50 px-4 py-5 text-sm text-muted-foreground">
            Every property already has a construction status. Create another
            property first or update an existing construction status.
          </div>
        ) : (
          <div className="space-y-2">
            <Label htmlFor="construction-property">Property</Label>
            <select
              id="construction-property"
              value={propertyId}
              onChange={(event) => setPropertyId(event.target.value)}
              className={fieldClassName}
              disabled={isSaving}
            >
              <option value="">Select a property</option>
              {availableProperties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.title}
                  {property.locationLabel ? ` — ${property.locationLabel}` : ""}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <SectionHeading
          title="Status details"
          description="Set the overall phase, an optional public note, and whether the update is visible on the website."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="construction-phase">Phase</Label>
            <select
              id="construction-phase"
              value={phase}
              onChange={(event) =>
                setPhase(event.target.value as ConstructionPhase)
              }
              className={fieldClassName}
              disabled={isSaving}
            >
              <option value="ONGOING">Ongoing</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="construction-published">Publication</Label>
            <select
              id="construction-published"
              value={isPublished ? "published" : "draft"}
              onChange={(event) =>
                setIsPublished(event.target.value === "published")
              }
              className={fieldClassName}
              disabled={isSaving}
            >
              <option value="published">Published on public site</option>
              <option value="draft">Draft (hidden from public site)</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="construction-summary">Project note (optional)</Label>
            <span className="text-[11px] text-muted-foreground">
              {summary.length}/1000
            </span>
          </div>
          <textarea
            id="construction-summary"
            value={summary}
            onChange={(event) => setSummary(event.target.value.slice(0, 1000))}
            maxLength={1000}
            rows={3}
            placeholder="Share a short update about the current construction progress."
            className={textareaClassName}
            disabled={isSaving}
          />
        </div>
      </div>

      <div className="space-y-4">
        <SectionHeading
          title="Stage progress"
          description="Set progress from 0 to 100 for each of the 28 construction stages. Overall progress is averaged across all stages."
        />

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-border bg-background/60 px-4 py-3 text-xs text-muted-foreground">
          <span>
            Overall progress:{" "}
            <strong className="font-semibold text-foreground">
              {overallProgress}%
            </strong>
          </span>
          <span>
            Completed:{" "}
            <strong className="font-semibold text-foreground">
              {completedCount}
            </strong>
          </span>
          <span>
            In progress:{" "}
            <strong className="font-semibold text-foreground">
              {inProgressCount}
            </strong>
          </span>
        </div>

        {optionsQuery.isPending && stages.length === 0 ? (
          <div className="grid gap-3 md:grid-cols-2">
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="h-[86px] animate-pulse rounded-lg bg-muted"
              />
            ))}
          </div>
        ) : stages.length === 0 ? (
          <p className="rounded-lg border border-destructive/30 bg-card px-4 py-3 text-sm text-destructive">
            Could not load the construction stages.{" "}
            <button
              type="button"
              onClick={() => void optionsQuery.refetch()}
              className="font-semibold underline underline-offset-4"
            >
              Retry
            </button>
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {stages.map((stage) => {
              const value = clampProgress(progressByStage[stage.id] ?? 0);
              const inputId = `construction-stage-${stage.id}`;

              return (
                <div
                  key={stage.id}
                  className="rounded-lg border border-border bg-card p-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <label
                      htmlFor={inputId}
                      className="text-sm font-medium leading-5 text-foreground"
                    >
                      <span className="mr-2 text-xs tabular-nums text-muted-foreground">
                        {String(stage.id).padStart(2, "0")}
                      </span>
                      {stage.name.en}
                    </label>
                    <span
                      className={`shrink-0 text-xs font-semibold tabular-nums ${
                        value >= 100
                          ? "text-emerald-700 dark:text-emerald-300"
                          : value > 0
                            ? "text-gold"
                            : "text-muted-foreground"
                      }`}
                    >
                      {value}%
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={value}
                      onChange={(event) =>
                        updateStageProgress(stage.id, Number(event.target.value))
                      }
                      aria-label={`${stage.name.en} progress slider`}
                      className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[var(--primary-text)]"
                      disabled={isSaving}
                    />
                    <Input
                      id={inputId}
                      type="number"
                      min={0}
                      max={100}
                      step={1}
                      value={value}
                      onChange={(event) =>
                        updateStageProgress(stage.id, Number(event.target.value))
                      }
                      className="h-9 w-20 shrink-0 text-right tabular-nums"
                      disabled={isSaving}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5">
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSaving}
          >
            Cancel
          </Button>
        ) : null}
        {!isEditing && !onCancel ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              resetForm();
              setCreatedStatus(null);
            }}
            disabled={isSaving}
          >
            <RotateCcw aria-hidden="true" />
            Reset
          </Button>
        ) : null}
        <Button
          type="submit"
          disabled={isSaving || stages.length === 0}
          className="bg-primary text-white hover:bg-primary-hover"
        >
          {isSaving ? (
            <Loader2 aria-hidden="true" className="animate-spin" />
          ) : isEditing ? (
            <Save aria-hidden="true" />
          ) : (
            <Plus aria-hidden="true" />
          )}
          {isSaving
            ? isEditing
              ? "Saving..."
              : "Adding..."
            : isEditing
              ? "Save changes"
              : "Add construction status"}
        </Button>
      </div>
    </form>
  );
}
