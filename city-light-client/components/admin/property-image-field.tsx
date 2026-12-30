"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import PropertyImage from "@/components/public/shared/PropertyImage";
import { Label } from "@/components/ui/label";
import { useUploadAdminPropertyImage } from "@/hooks/use-admin-properties";
import type { PropertyImagePurpose } from "@/lib/admin-property-service";
import {
  IMAGE_UPLOAD_HELP,
  UPLOADS_DISABLED_MESSAGE,
  uploadsDisabled,
} from "@/lib/media-uploads";
import { parseImageLines } from "@/lib/property-form";

interface PropertyImageFieldProps {
  id: string;
  label: string;
  /** Singular name used in button labels, such as "floor plan". */
  itemLabel: string;
  /** Decides how the server resizes and compresses uploads. */
  purpose: PropertyImagePurpose;
  /** Badge for the first item instead of its number. */
  firstItemBadge?: string;
  /** One image URL per line, in display order. */
  value: string;
  /** Receives an updater, so uploads never overwrite newer edits. */
  onChange: (update: (current: string) => string) => void;
  onUploadingChange: (isUploading: boolean) => void;
}

const textareaClassName =
  "min-h-24 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-gold focus:ring-3 focus:ring-gold/15";

const uploadInputAccept =
  "image/jpeg,image/png,image/webp,image/gif,image/avif";

export function PropertyImageField({
  id,
  label,
  itemLabel,
  purpose,
  firstItemBadge,
  value,
  onChange,
  onUploadingChange,
}: PropertyImageFieldProps) {
  const uploadMutation = useUploadAdminPropertyImage();
  const [uploadError, setUploadError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const images = parseImageLines(value);

  async function handleUpload(files: File[]) {
    if (files.length === 0) {
      return;
    }

    setUploadError("");
    setIsUploading(true);
    onUploadingChange(true);

    try {
      for (const file of files) {
        const { url } = await uploadMutation.mutateAsync({ file, purpose });
        // Added one by one, so files saved before a failure are kept.
        onChange((current) => [...parseImageLines(current), url].join("\n"));
      }

      toast.success(
        files.length === 1
          ? `1 ${itemLabel} uploaded.`
          : `${files.length} ${itemLabel}s uploaded.`,
      );
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : "Unable to upload the image. Please try again.",
      );
    } finally {
      setIsUploading(false);
      onUploadingChange(false);
    }
  }

  function removeImage(source: string) {
    onChange((current) =>
      parseImageLines(current)
        .filter((image) => image !== source)
        .join("\n"),
    );
  }

  function moveImage(source: string, direction: -1 | 1) {
    onChange((current) => {
      const items = parseImageLines(current);
      const index = items.indexOf(source);
      const target = index + direction;

      if (index < 0 || target < 0 || target >= items.length) {
        return current;
      }

      [items[index], items[target]] = [items[target], items[index]];

      return items.join("\n");
    });
  }

  return (
    <div className="space-y-3">
      <Label htmlFor={id}>{label}</Label>

      <div className="flex flex-wrap items-center gap-3">
        <label
          className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-primary-text transition-colors hover:bg-muted ${
            isUploading || uploadsDisabled
              ? "pointer-events-none opacity-60"
              : ""
          }`}
        >
          {isUploading ? (
            <Loader2 size={16} aria-hidden="true" className="animate-spin" />
          ) : (
            <ImagePlus size={16} aria-hidden="true" />
          )}
          {isUploading ? "Uploading…" : `Choose ${itemLabel}s from device`}
          <input
            type="file"
            multiple
            accept={uploadInputAccept}
            className="sr-only"
            disabled={isUploading || uploadsDisabled}
            onChange={(event) => {
              const selected = event.target.files
                ? Array.from(event.target.files)
                : [];
              event.target.value = "";
              void handleUpload(selected);
            }}
          />
        </label>
        <span className="text-xs text-muted-foreground">
          {uploadsDisabled
            ? `${UPLOADS_DISABLED_MESSAGE} Paste image links below.`
            : IMAGE_UPLOAD_HELP[purpose]}
        </span>
      </div>

      <textarea
        id={id}
        value={value}
        onChange={(event) => {
          const text = event.target.value;
          onChange(() => text);
        }}
        className={textareaClassName}
        placeholder={
          "Or paste image URLs (one per line):\nhttps://example.com/photo-1.jpg"
        }
      />

      {images.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((source, index) => (
            <div
              key={source}
              className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted"
            >
              <PropertyImage
                src={source}
                alt={`Preview of ${itemLabel} ${index + 1}`}
                sizes="(max-width: 640px) 50vw, 200px"
                imageClassName="object-contain"
                fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
              />
              <span className="absolute left-1.5 top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-background/90 px-1.5 text-[10px] font-semibold text-foreground shadow-sm">
                {index === 0 && firstItemBadge ? firstItemBadge : index + 1}
              </span>
              <div className="absolute right-1.5 top-1.5 flex gap-1">
                <button
                  type="button"
                  aria-label={`Move ${itemLabel} earlier`}
                  disabled={index === 0}
                  onClick={() => moveImage(source, -1)}
                  className="flex size-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-colors hover:bg-background disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowUp size={12} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Move ${itemLabel} later`}
                  disabled={index === images.length - 1}
                  onClick={() => moveImage(source, 1)}
                  className="flex size-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-colors hover:bg-background disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowDown size={12} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${itemLabel}`}
                  onClick={() => removeImage(source)}
                  className="flex size-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-colors hover:bg-background"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {uploadError ? (
        <p role="alert" className="text-sm text-destructive">
          {uploadError}
        </p>
      ) : null}
    </div>
  );
}
