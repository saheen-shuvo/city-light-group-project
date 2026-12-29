"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateAdminLocation } from "@/hooks/use-admin-properties";
import type { PropertyLocation } from "@/lib/types/property.types";

const EMPTY_VALUES = { name: "", area: "", city: "Dhaka" };

const FIELDS = [
  { key: "name", label: "Location name", placeholder: "e.g. Bashundhara R/A" },
  { key: "area", label: "Area (optional)", placeholder: "e.g. Bashundhara" },
  { key: "city", label: "City (optional)", placeholder: "e.g. Dhaka" },
] as const;

/** Must be rendered outside the property form: a form cannot contain a form. */
export function AdminLocationDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (location: PropertyLocation) => void;
}) {
  const createMutation = useCreateAdminLocation();
  const [values, setValues] = useState(EMPTY_VALUES);

  function handleOpenChange(nextOpen: boolean) {
    if (createMutation.isPending) {
      return;
    }

    if (!nextOpen) {
      setValues(EMPTY_VALUES);
      createMutation.reset();
    }

    onOpenChange(nextOpen);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (createMutation.isPending) {
      return;
    }

    createMutation.mutate(
      {
        name: values.name.trim(),
        area: values.area.trim() || null,
        city: values.city.trim() || null,
      },
      {
        onSuccess: (location) => {
          toast.success("Location added.");
          setValues(EMPTY_VALUES);
          onCreated(location);
          onOpenChange(false);
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl text-foreground">
            Add new location
          </DialogTitle>
          <DialogDescription>
            Visitors can filter properties by this location. Put the plot and
            road number in the property&apos;s Address field instead.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {FIELDS.map(({ key, label, placeholder }) => (
            <div key={key} className="space-y-2">
              <Label htmlFor={`location-${key}`}>{label}</Label>
              <Input
                id={`location-${key}`}
                value={values[key]}
                onChange={(event) => {
                  const { value } = event.target;
                  setValues((current) => ({ ...current, [key]: value }));
                }}
                className="h-10"
                placeholder={placeholder}
                required={key === "name"}
                minLength={key === "name" ? 2 : undefined}
                maxLength={120}
              />
            </div>
          ))}

          {createMutation.isError ? (
            <p role="alert" className="text-sm text-destructive">
              {createMutation.error.message}
            </p>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? (
                <Loader2 aria-hidden="true" className="animate-spin" />
              ) : (
                <Plus aria-hidden="true" />
              )}
              {createMutation.isPending ? "Adding…" : "Add location"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
