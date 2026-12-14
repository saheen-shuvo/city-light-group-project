"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ApiError } from "@/services/api-client";
import type {
  UpdateAdminPropertyPayload,
} from "@/services/admin-property-service";
import { useUpdateAdminProperty } from "@/hooks/use-admin-properties";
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
import type {
  Property,
  PropertyStatus,
  PropertyType,
} from "@/types/property.types";

interface AdminPropertyEditDialogProps {
  property: Property;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface EditFormState {
  title: string;
  description: string;
  type: PropertyType;
  status: PropertyStatus;
  price: string;
  area: string;
  bedrooms: string;
  bathrooms: string;
  address: string;
  thumbnail: string;
  isFeatured: boolean;
  isPublished: boolean;
}

const propertyTypes: PropertyType[] = ["RESIDENTIAL", "COMMERCIAL", "LAND"];
const propertyStatuses: PropertyStatus[] = ["UPCOMING", "ONGOING", "COMPLETED"];

const fieldClassName =
  "h-10 w-full rounded-lg border border-[#dddcd2] bg-white px-3 text-sm text-[#203630] outline-none transition-colors focus:border-[#9b8054] focus:ring-3 focus:ring-[#9b8054]/15";

const selectClassName =
  "h-10 w-full rounded-lg border border-[#dddcd2] bg-white px-3 text-sm text-[#203630] outline-none transition-colors focus:border-[#9b8054] focus:ring-3 focus:ring-[#9b8054]/15";

function formatLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function parseNullableNumber(value: string, label: string, integer = false) {
  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  const parsed = Number(trimmed);

  if (!Number.isFinite(parsed) || parsed < 0 || (integer && !Number.isInteger(parsed))) {
    throw new Error(`${label} must be a non-negative ${integer ? "whole number" : "number"}.`);
  }

  return parsed;
}

export function AdminPropertyEditDialog({
  property,
  open,
  onOpenChange,
}: AdminPropertyEditDialogProps) {
  const updateMutation = useUpdateAdminProperty();
  const [form, setForm] = useState<EditFormState>({
    title: property.title,
    description: property.description,
    type: property.type,
    status: property.status,
    price: property.price ?? "",
    area: property.area ?? "",
    bedrooms: property.bedrooms?.toString() ?? "",
    bathrooms: property.bathrooms?.toString() ?? "",
    address: property.address ?? "",
    thumbnail: property.thumbnail ?? "",
    isFeatured: property.isFeatured,
    isPublished: property.isPublished,
  });
  const [formError, setFormError] = useState("");

  function updateField<Key extends keyof EditFormState>(
    key: Key,
    value: EditFormState[Key],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const title = form.title.trim();
    const description = form.description.trim();

    if (title.length < 3) {
      setFormError("Title must be at least 3 characters.");
      return;
    }

    if (description.length < 10) {
      setFormError("Description must be at least 10 characters.");
      return;
    }

    let payload: UpdateAdminPropertyPayload;

    try {
      payload = {
        title,
        description,
        type: form.type,
        status: form.status,
        price: parseNullableNumber(form.price, "Price"),
        area: parseNullableNumber(form.area, "Area"),
        bedrooms: parseNullableNumber(form.bedrooms, "Bedrooms", true),
        bathrooms: parseNullableNumber(form.bathrooms, "Bathrooms", true),
        address: form.address.trim() || null,
        thumbnail: form.thumbnail.trim() || null,
        isFeatured: form.isFeatured,
        isPublished: form.isPublished,
      };
    } catch (validationError) {
      setFormError(
        validationError instanceof Error
          ? validationError.message
          : "Please check the entered values.",
      );
      return;
    }

    try {
      await updateMutation.mutateAsync({ slug: property.slug, payload });
      toast.success("Property updated successfully.");
      onOpenChange(false);
    } catch (updateError) {
      setFormError(
        updateError instanceof ApiError
          ? updateError.message
          : updateError instanceof Error
            ? updateError.message
            : "Unable to update this property. Please try again.",
      );
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!updateMutation.isPending) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl text-[#203630]">
            Edit property
          </DialogTitle>
          <DialogDescription>
            Update the details for {property.title}. The URL slug stays unchanged.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-1 rounded-lg bg-[#f8f7f2] px-3 py-2.5 text-xs text-[#737970] sm:grid-cols-2">
            <p>
              <span className="font-semibold text-[#203630]">Category:</span>{" "}
              {property.category.name}
            </p>
            <p>
              <span className="font-semibold text-[#203630]">Location:</span>{" "}
              {[property.location.name, property.location.city, property.location.area]
                .filter(Boolean)
                .join(", ")}
            </p>
            <p className="sm:col-span-2">
              <span className="font-semibold text-[#203630]">Slug:</span>{" "}
              <code>{property.slug}</code>
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-property-title">Title</Label>
            <Input
              id="admin-property-title"
              value={form.title}
              onChange={(event) => updateField("title", event.target.value)}
              className={fieldClassName}
              required
              minLength={3}
              maxLength={255}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-property-description">Description</Label>
            <textarea
              id="admin-property-description"
              value={form.description}
              onChange={(event) => updateField("description", event.target.value)}
              className="min-h-28 w-full rounded-lg border border-[#dddcd2] bg-white px-3 py-2 text-sm text-[#203630] outline-none transition-colors focus:border-[#9b8054] focus:ring-3 focus:ring-[#9b8054]/15"
              required
              minLength={10}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="admin-property-type">Type</Label>
              <select
                id="admin-property-type"
                value={form.type}
                onChange={(event) =>
                  updateField("type", event.target.value as PropertyType)
                }
                className={selectClassName}
              >
                {propertyTypes.map((type) => (
                  <option key={type} value={type}>
                    {formatLabel(type)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-property-status">Status</Label>
              <select
                id="admin-property-status"
                value={form.status}
                onChange={(event) =>
                  updateField("status", event.target.value as PropertyStatus)
                }
                className={selectClassName}
              >
                {propertyStatuses.map((status) => (
                  <option key={status} value={status}>
                    {formatLabel(status)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-property-price">Price</Label>
              <Input
                id="admin-property-price"
                type="number"
                min={0}
                step="0.01"
                value={form.price}
                onChange={(event) => updateField("price", event.target.value)}
                className={fieldClassName}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-property-area">Area</Label>
              <Input
                id="admin-property-area"
                type="number"
                min={0}
                step="0.01"
                value={form.area}
                onChange={(event) => updateField("area", event.target.value)}
                className={fieldClassName}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-property-bedrooms">Bedrooms</Label>
              <Input
                id="admin-property-bedrooms"
                type="number"
                min={0}
                step={1}
                value={form.bedrooms}
                onChange={(event) => updateField("bedrooms", event.target.value)}
                className={fieldClassName}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-property-bathrooms">Bathrooms</Label>
              <Input
                id="admin-property-bathrooms"
                type="number"
                min={0}
                step={1}
                value={form.bathrooms}
                onChange={(event) => updateField("bathrooms", event.target.value)}
                className={fieldClassName}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-property-address">Address</Label>
            <Input
              id="admin-property-address"
              value={form.address}
              onChange={(event) => updateField("address", event.target.value)}
              className={fieldClassName}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-property-thumbnail">Thumbnail URL</Label>
            <Input
              id="admin-property-thumbnail"
              type="url"
              value={form.thumbnail}
              onChange={(event) => updateField("thumbnail", event.target.value)}
              className={fieldClassName}
              placeholder="https://example.com/property.jpg"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-2 rounded-lg border border-[#e4e3db] px-3 py-2.5 text-sm text-[#203630]">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(event) =>
                  updateField("isFeatured", event.target.checked)
                }
                className="size-4 accent-[#29443a]"
              />
              Featured property
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-[#e4e3db] px-3 py-2.5 text-sm text-[#203630]">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(event) =>
                  updateField("isPublished", event.target.checked)
                }
                className="size-4 accent-[#29443a]"
              />
              Published on public site
            </label>
          </div>

          {formError && (
            <p
              role="alert"
              className="rounded-md border border-[#e8d0ca] bg-[#fff7f5] px-3 py-2.5 text-sm text-[#783b32]"
            >
              {formError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-[#ecebe5] pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateMutation.isPending}
              className="bg-[#29443a] text-white hover:bg-[#203630]"
            >
              {updateMutation.isPending ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
