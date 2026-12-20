"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, ImagePlus, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import PropertyImage from "@/components/public/shared/PropertyImage";
import { Button } from "@/components/ui/button";
import {
  useCreateAdminReview,
  useUploadAdminReviewImage,
} from "@/hooks/use-admin-reviews";
import { ApiError } from "@/lib/api-client";
import { cleanupReviewImages } from "@/lib/admin-review-service";

const uploadInputAccept =
  "image/jpeg,image/png,image/webp,image/gif,image/avif";

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

const allowedImageTypes = new Set(uploadInputAccept.split(","));

export function AdminReviewForm() {
  const uploadMutation = useUploadAdminReviewImage();
  const createMutation = useCreateAdminReview();
  const [imageUrl, setImageUrl] = useState("");
  const [formError, setFormError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [createdReview, setCreatedReview] = useState<{
    id: string;
    imageUrl: string;
  } | null>(null);

  const isSaving = createMutation.isPending;

  async function handleUpload(file: File | undefined) {
    if (!file) {
      return;
    }

    setUploadError("");
    setFormError("");
    setCreatedReview(null);

    if (!allowedImageTypes.has(file.type)) {
      setUploadError("Only JPG, PNG, WebP, GIF, or AVIF images are allowed.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setUploadError("Image must be 10MB or smaller.");
      return;
    }

    setIsUploading(true);

    try {
      const uploaded = await uploadMutation.mutateAsync(file);
      setImageUrl(uploaded.url);
      toast.success("Review image uploaded.");
    } catch (error) {
      setUploadError(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Unable to upload the review image. Please try again.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  async function handleRemoveImage() {
    const url = imageUrl;

    setImageUrl("");
    setFormError("");
    setCreatedReview(null);

    if (!url.startsWith("/images/reviews/")) {
      return;
    }

    try {
      await cleanupReviewImages([url]);
    } catch (error) {
      console.error("Failed to clean up the unused review image:", error);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setCreatedReview(null);

    if (!imageUrl.trim()) {
      setFormError("Please upload a review image first.");
      return;
    }

    try {
      const review = await createMutation.mutateAsync({
        imageUrl: imageUrl.trim(),
      });

      setCreatedReview({ id: review.id, imageUrl: review.imageUrl });
      setImageUrl("");
      toast.success("Review added successfully.");
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Unable to add this review. Please try again.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-3">
        <p className="text-sm font-medium text-foreground">Review image</p>

        <div className="flex flex-wrap items-center gap-3">
          <label
            className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-primary transition-colors hover:bg-muted ${
              isUploading || isSaving
                ? "pointer-events-none opacity-60"
                : ""
            }`}
          >
            {isUploading ? (
              <Loader2 size={16} aria-hidden="true" className="animate-spin" />
            ) : (
              <Upload size={16} aria-hidden="true" />
            )}
            {isUploading
              ? "Uploading…"
              : imageUrl
                ? "Replace image from device"
                : "Choose image from device"}
            <input
              type="file"
              accept={uploadInputAccept}
              className="sr-only"
              disabled={isUploading || isSaving}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                void handleUpload(file);
              }}
            />
          </label>
          <span className="text-xs text-muted-foreground">
            JPG, PNG, WebP, GIF or AVIF up to 10MB. Saved to
            public/images/reviews.
          </span>
        </div>

        {imageUrl ? (
          <div className="relative aspect-[4/3] w-full max-w-md overflow-hidden rounded-lg border border-border bg-muted">
            <PropertyImage
              src={imageUrl}
              alt="Review preview"
              sizes="(max-width: 640px) 100vw, 448px"
              imageClassName="object-contain"
              fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
            />
            <button
              type="button"
              aria-label="Remove selected review image"
              disabled={isSaving}
              onClick={() => void handleRemoveImage()}
              className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-colors hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="flex aspect-[4/3] w-full max-w-md flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/40 text-center text-muted-foreground">
            <ImagePlus size={28} aria-hidden="true" className="opacity-60" />
            <p className="text-xs">No review image selected yet.</p>
          </div>
        )}
      </div>

      {uploadError ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          {uploadError}
        </p>
      ) : null}

      {formError ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          {formError}
        </p>
      ) : null}

      {createdReview ? (
        <div className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2.5 text-sm text-foreground">
          <p className="flex items-center gap-2 font-semibold">
            <CheckCircle2 size={16} aria-hidden="true" className="text-primary" />
            Review added successfully.
          </p>
          <Link
            href="/dashboard/admin/reviews"
            className="mt-1 inline-block font-semibold text-primary underline-offset-4 hover:underline"
          >
            View all reviews
          </Link>
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Link
          href="/dashboard/admin/reviews"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium text-primary transition-colors hover:bg-muted"
        >
          View reviews
        </Link>
        <Button
          type="submit"
          disabled={!imageUrl || isUploading || isSaving}
          className="h-10 bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          {isSaving ? (
            <>
              <Loader2 size={16} aria-hidden="true" className="animate-spin" />
              Adding review…
            </>
          ) : (
            "Add review"
          )}
        </Button>
      </div>
    </form>
  );
}
