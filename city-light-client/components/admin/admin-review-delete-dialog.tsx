"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDeleteAdminReview } from "@/hooks/use-admin-reviews";
import { ApiError } from "@/lib/api-client";
import type { Review } from "@/lib/types/review.types";

interface AdminReviewDeleteDialogProps {
  review: Review;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AdminReviewDeleteDialog({
  review,
  open,
  onOpenChange,
}: AdminReviewDeleteDialogProps) {
  const deleteMutation = useDeleteAdminReview();
  const [deleteError, setDeleteError] = useState("");

  async function handleDelete() {
    setDeleteError("");

    try {
      const { imageRemoved } = await deleteMutation.mutateAsync({
        id: review.id,
        imageUrl: review.imageUrl,
      });
      if (imageRemoved) {
        toast.success("Review deleted successfully.");
      } else {
        toast.warning(
          "Review deleted, but its image file could not be removed.",
        );
      }
      onOpenChange(false);
    } catch (error) {
      setDeleteError(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Unable to delete this review. Please try again.",
      );
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!deleteMutation.isPending) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl text-foreground">
            Delete review
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this review image? This action
            cannot be undone.
          </DialogDescription>
        </DialogHeader>

        {deleteError && (
          <p
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
          >
            {deleteError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => void handleDelete()}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? "Deleting…" : "Delete review"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
