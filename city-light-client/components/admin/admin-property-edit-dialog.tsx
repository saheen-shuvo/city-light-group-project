"use client";

import { PropertyForm } from "@/components/admin/property-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Property } from "@/lib/types/property.types";

interface AdminPropertyEditDialogProps {
  property: Property;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AdminPropertyEditDialog({
  property,
  open,
  onOpenChange,
}: AdminPropertyEditDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl text-foreground">
            Edit property
          </DialogTitle>
          <DialogDescription>
            Update the details for {property.title}. The URL slug stays
            unchanged.
          </DialogDescription>
        </DialogHeader>

        <PropertyForm
          key={property.id}
          property={property}
          onCancel={() => onOpenChange(false)}
          onSaved={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
