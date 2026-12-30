"use client";

import { useState } from "react";
import { FileText, FileUp, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUploadAdminPropertyBrochure } from "@/hooks/use-admin-properties";
import {
  BROCHURE_ERROR_MESSAGES,
  BROCHURE_UPLOAD_HELP,
  MAX_BROCHURE_UPLOAD_BYTES,
  UPLOADS_DISABLED_MESSAGE,
  uploadsDisabled,
} from "@/lib/media-uploads";

interface PropertyBrochureFieldProps {
  value: string;
  onChange: (url: string) => void;
  onUploadingChange: (isUploading: boolean) => void;
}

export function PropertyBrochureField({
  value,
  onChange,
  onUploadingChange,
}: PropertyBrochureFieldProps) {
  const uploadMutation = useUploadAdminPropertyBrochure();
  const [uploadError, setUploadError] = useState("");
  const isUploading = uploadMutation.isPending;

  async function handleUpload(file: File | undefined) {
    if (!file) {
      return;
    }

    setUploadError("");

    // Saves sending a file that the server would only refuse.
    if (file.size > MAX_BROCHURE_UPLOAD_BYTES) {
      setUploadError(BROCHURE_ERROR_MESSAGES["too-large"]);
      return;
    }

    onUploadingChange(true);

    try {
      const { url } = await uploadMutation.mutateAsync(file);
      onChange(url);
      toast.success("Brochure uploaded.");
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : "Unable to upload the brochure. Please try again.",
      );
    } finally {
      onUploadingChange(false);
    }
  }

  return (
    <div className="space-y-3">
      <Label htmlFor="property-brochure">Brochure PDF (optional)</Label>

      <div className="flex flex-wrap items-center gap-3">
        <label
          className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-primary-text transition-colors focus-within:ring-3 focus-within:ring-gold/15 hover:bg-muted ${
            isUploading || uploadsDisabled
              ? "pointer-events-none opacity-60"
              : ""
          }`}
        >
          {isUploading ? (
            <Loader2 size={16} aria-hidden="true" className="animate-spin" />
          ) : (
            <FileUp size={16} aria-hidden="true" />
          )}
          {isUploading
            ? "Uploading…"
            : value
              ? "Replace PDF"
              : "Choose PDF from device"}
          <input
            type="file"
            accept="application/pdf"
            className="sr-only"
            disabled={isUploading || uploadsDisabled}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              void handleUpload(file);
            }}
          />
        </label>
        <span className="text-xs text-muted-foreground">
          {uploadsDisabled
            ? `${UPLOADS_DISABLED_MESSAGE} Paste a PDF link below.`
            : BROCHURE_UPLOAD_HELP}
        </span>
      </div>

      <Input
        id="property-brochure"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 rounded-lg border-border bg-card px-3 text-sm"
        placeholder="Or paste a link: https://example.com/brochure.pdf"
      />

      {value ? (
        <div className="flex items-center gap-2">
          <a
            href={value}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary-text underline underline-offset-4"
          >
            <FileText size={16} aria-hidden="true" />
            Open current brochure
          </a>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange("")}
          >
            <X aria-hidden="true" />
            Remove
          </Button>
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
