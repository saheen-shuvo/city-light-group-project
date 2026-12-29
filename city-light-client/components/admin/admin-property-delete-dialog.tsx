"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useDeleteAdminProperty } from "@/hooks/use-admin-properties";
import { ApiError } from "@/lib/api-client";
import { getPropertyFloorPlans, getPropertyGallery } from "@/lib/property-format";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Property } from "@/lib/types/property.types";

interface AdminPropertyDeleteDialogProps {
  property: Property;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AdminPropertyDeleteDialog({
  property,
  open,
  onOpenChange,
}: AdminPropertyDeleteDialogProps) {
  const deleteMutation = useDeleteAdminProperty();
  const [deleteError, setDeleteError] = useState("");

  async function handleDelete() {
    setDeleteError("");

    try {
      await deleteMutation.mutateAsync({
        slug: property.slug,
        fileUrls: [
          ...getPropertyGallery(property),
          ...getPropertyFloorPlans(property),
          ...(property.brochureUrl ? [property.brochureUrl] : []),
        ],
      });
      toast.success("Property deleted successfully.");
      onOpenChange(false);
    } catch (error) {
      setDeleteError(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Unable to delete this property. Please try again.",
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
            Delete property
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete <strong>{property.title}</strong>?
            This action cannot be undone.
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
            {deleteMutation.isPending ? "Deleting…" : "Delete property"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
