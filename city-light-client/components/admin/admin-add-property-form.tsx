"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ImagePlus, Loader2, Plus, Upload, X } from "lucide-react";
import { toast } from "sonner";
import PropertyImage from "@/components/public/shared/PropertyImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useAdminPropertyOptions,
  useCreateAdminProperty,
  useUploadAdminPropertyImage,
} from "@/hooks/use-admin-properties";
import { ApiError } from "@/lib/api-client";
import type { CreateAdminPropertyPayload } from "@/lib/admin-property-service";
import type {
  PropertyStatus,
  PropertyType,
} from "@/lib/types/property.types";

interface AddPropertyFormState {
  title: string;
  description: string;
  type: PropertyType;
  status: PropertyStatus;
  categoryId: string;
  locationId: string;
  price: string;
  area: string;
  bedrooms: string;
  bathrooms: string;
  address: string;
  thumbnail: string;
  imagesText: string;
  isFeatured: boolean;
  isPublished: boolean;
}

const initialFormState: AddPropertyFormState = {
  title: "",
  description: "",
  type: "RESIDENTIAL",
  status: "UPCOMING",
  categoryId: "",
  locationId: "",
  price: "",
  area: "",
  bedrooms: "",
  bathrooms: "",
  address: "",
  thumbnail: "",
  imagesText: "",
  isFeatured: false,
  isPublished: false,
};

const propertyTypes: PropertyType[] = ["RESIDENTIAL", "COMMERCIAL", "LAND"];
const propertyStatuses: PropertyStatus[] = ["UPCOMING", "ONGOING", "COMPLETED"];

const fieldClassName =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none transition-colors focus:border-gold focus:ring-3 focus:ring-gold/15 disabled:cursor-not-allowed disabled:opacity-60";

const selectClassName =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none transition-colors focus:border-gold focus:ring-3 focus:ring-gold/15 disabled:cursor-not-allowed disabled:opacity-60";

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

  if (
    !Number.isFinite(parsed) ||
    parsed < 0 ||
    (integer && !Number.isInteger(parsed))
  ) {
    throw new Error(
      `${label} must be a non-negative ${integer ? "whole number" : "number"}.`,
    );
  }

  return parsed;
}

const uploadInputAccept =
  "image/jpeg,image/png,image/webp,image/gif,image/avif";

export function AdminAddPropertyForm() {
  const createMutation = useCreateAdminProperty();
  const uploadMutation = useUploadAdminPropertyImage();
  const optionsQuery = useAdminPropertyOptions();
  const categories = optionsQuery.data?.categories ?? [];
  const locations = optionsQuery.data?.locations ?? [];
  const [form, setForm] = useState<AddPropertyFormState>(initialFormState);
  const [formError, setFormError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [isUploadingThumbnail, setIsUploadingThumbnail] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [createdProperty, setCreatedProperty] = useState<{
    title: string;
    slug: string;
  } | null>(null);
  const galleryImages = form.imagesText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  function updateField<Key extends keyof AddPropertyFormState>(
    key: Key,
    value: AddPropertyFormState[Key],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleThumbnailUpload(file: File | undefined) {
    if (!file) {
      return;
    }

    setUploadError("");
    setIsUploadingThumbnail(true);

    try {
      const uploaded = await uploadMutation.mutateAsync(file);
      updateField("thumbnail", uploaded.url);
      toast.success("Thumbnail uploaded.");
    } catch (error) {
      setUploadError(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Unable to upload the image. Please try again.",
      );
    } finally {
      setIsUploadingThumbnail(false);
    }
  }

  async function handleGalleryUpload(files: File[]) {
    if (files.length === 0) {
      return;
    }

    setUploadError("");
    setIsUploadingGallery(true);

    try {
      const uploadedUrls: string[] = [];

      for (const file of files) {
        const uploaded = await uploadMutation.mutateAsync(file);
        uploadedUrls.push(uploaded.url);
      }

      const existing = form.imagesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      updateField("imagesText", [...existing, ...uploadedUrls].join("\n"));
      toast.success(
        uploadedUrls.length === 1
          ? "Image uploaded."
          : `${uploadedUrls.length} images uploaded.`,
      );
    } catch (error) {
      setUploadError(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Unable to upload the image. Please try again.",
      );
    } finally {
      setIsUploadingGallery(false);
    }
  }

  function removeGalleryImage(source: string) {
    updateField(
      "imagesText",
      galleryImages.filter((image) => image !== source).join("\n"),
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setCreatedProperty(null);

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

    if (!form.categoryId) {
      setFormError("Please select a category.");
      return;
    }

    if (!form.locationId) {
      setFormError("Please select a location.");
      return;
    }

    let payload: CreateAdminPropertyPayload;

    try {
      payload = {
        title,
        description,
        type: form.type,
        status: form.status,
        categoryId: form.categoryId,
        locationId: form.locationId,
        price: parseNullableNumber(form.price, "Price"),
        area: parseNullableNumber(form.area, "Area"),
        bedrooms: parseNullableNumber(form.bedrooms, "Bedrooms", true),
        bathrooms: parseNullableNumber(form.bathrooms, "Bathrooms", true),
        address: form.address.trim() || null,
        thumbnail: form.thumbnail.trim() || null,
        images: form.imagesText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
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
      const created = await createMutation.mutateAsync(payload);
      toast.success("Property created successfully.");
      setForm(initialFormState);
      setCreatedProperty({ title: created.title, slug: created.slug });
    } catch (createError) {
      setFormError(
        createError instanceof ApiError
          ? createError.message
          : createError instanceof Error
            ? createError.message
            : "Unable to create the property. Please try again.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="add-property-title">Title</Label>
        <Input
          id="add-property-title"
          value={form.title}
          onChange={(event) => updateField("title", event.target.value)}
          className={fieldClassName}
          placeholder="e.g. Gulshan Heights Apartment"
          required
          minLength={3}
          maxLength={255}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="add-property-description">Description</Label>
        <textarea
          id="add-property-description"
          value={form.description}
          onChange={(event) => updateField("description", event.target.value)}
          className="min-h-32 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-gold focus:ring-3 focus:ring-gold/15"
          placeholder="Describe the property, its features, and surroundings."
          required
          minLength={10}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="add-property-type">Type</Label>
          <select
            id="add-property-type"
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
          <Label htmlFor="add-property-status">Status</Label>
          <select
            id="add-property-status"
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
          <Label htmlFor="add-property-category">Category</Label>
          <select
            id="add-property-category"
            value={form.categoryId}
            onChange={(event) => updateField("categoryId", event.target.value)}
            className={selectClassName}
            disabled={optionsQuery.isPending}
            required
          >
            <option value="">
              {optionsQuery.isPending ? "Loading categories…" : "Select a category"}
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {optionsQuery.isError && (
            <p role="alert" className="text-xs text-destructive">
              Could not load categories.{" "}
              <button
                type="button"
                onClick={() => void optionsQuery.refetch()}
                className="font-semibold underline underline-offset-4"
              >
                Retry
              </button>
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="add-property-location">Location</Label>
          <select
            id="add-property-location"
            value={form.locationId}
            onChange={(event) => updateField("locationId", event.target.value)}
            className={selectClassName}
            disabled={optionsQuery.isPending}
            required
          >
            <option value="">
              {optionsQuery.isPending ? "Loading locations…" : "Select a location"}
            </option>
            {locations.map((location) => {
              const details = [location.city, location.area]
                .filter(Boolean)
                .join(", ");

              return (
                <option key={location.id} value={location.id}>
                  {details ? `${location.name} (${details})` : location.name}
                </option>
              );
            })}
          </select>
          {optionsQuery.isError && (
            <p role="alert" className="text-xs text-destructive">
              Could not load locations.{" "}
              <button
                type="button"
                onClick={() => void optionsQuery.refetch()}
                className="font-semibold underline underline-offset-4"
              >
                Retry
              </button>
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="add-property-price">Price</Label>
          <Input
            id="add-property-price"
            type="number"
            min={0}
            step="0.01"
            value={form.price}
            onChange={(event) => updateField("price", event.target.value)}
            className={fieldClassName}
            placeholder="e.g. 8500000"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="add-property-area">Area</Label>
          <Input
            id="add-property-area"
            type="number"
            min={0}
            step="0.01"
            value={form.area}
            onChange={(event) => updateField("area", event.target.value)}
            className={fieldClassName}
            placeholder="e.g. 1450"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="add-property-bedrooms">Bedrooms</Label>
          <Input
            id="add-property-bedrooms"
            type="number"
            min={0}
            step={1}
            value={form.bedrooms}
            onChange={(event) => updateField("bedrooms", event.target.value)}
            className={fieldClassName}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="add-property-bathrooms">Bathrooms</Label>
          <Input
            id="add-property-bathrooms"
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
        <Label htmlFor="add-property-address">Address</Label>
        <Input
          id="add-property-address"
          value={form.address}
          onChange={(event) => updateField("address", event.target.value)}
          className={fieldClassName}
          placeholder="Street address"
        />
      </div>

      <div className="space-y-3">
        <Label htmlFor="add-property-thumbnail">Thumbnail</Label>

        <div className="flex flex-wrap items-center gap-3">
          <label
            className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-primary transition-colors hover:bg-muted ${
              isUploadingThumbnail ? "pointer-events-none opacity-60" : ""
            }`}
          >
            {isUploadingThumbnail ? (
              <Loader2 size={16} aria-hidden="true" className="animate-spin" />
            ) : (
              <Upload size={16} aria-hidden="true" />
            )}
            {isUploadingThumbnail ? "Uploading…" : "Choose image from device"}
            <input
              type="file"
              accept={uploadInputAccept}
              className="sr-only"
              disabled={isUploadingThumbnail}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                void handleThumbnailUpload(file);
              }}
            />
          </label>
          <span className="text-xs text-muted-foreground">
            JPG, PNG, WebP, GIF or AVIF up to 10MB
          </span>
        </div>

        <Input
          id="add-property-thumbnail"
          type="text"
          inputMode="url"
          value={form.thumbnail}
          onChange={(event) => updateField("thumbnail", event.target.value)}
          className={fieldClassName}
          placeholder="Or paste an image URL: https://example.com/property.jpg"
        />

        {form.thumbnail.trim() && (
          <div className="relative h-44 w-full overflow-hidden rounded-lg border border-border bg-muted sm:max-w-sm">
            <PropertyImage
              src={form.thumbnail}
              alt="Thumbnail preview"
              sizes="384px"
              imageClassName="object-cover"
              fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
            />
          </div>
        )}
      </div>

      <div className="space-y-3">
        <Label htmlFor="add-property-images">Gallery images</Label>

        <div className="flex flex-wrap items-center gap-3">
          <label
            className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-primary transition-colors hover:bg-muted ${
              isUploadingGallery ? "pointer-events-none opacity-60" : ""
            }`}
          >
            {isUploadingGallery ? (
              <Loader2 size={16} aria-hidden="true" className="animate-spin" />
            ) : (
              <ImagePlus size={16} aria-hidden="true" />
            )}
            {isUploadingGallery
              ? "Uploading…"
              : "Choose images from device"}
            <input
              type="file"
              multiple
              accept={uploadInputAccept}
              className="sr-only"
              disabled={isUploadingGallery}
              onChange={(event) => {
                const selected = event.target.files
                  ? Array.from(event.target.files)
                  : [];
                event.target.value = "";
                void handleGalleryUpload(selected);
              }}
            />
          </label>
          <span className="text-xs text-muted-foreground">
            Select one or more images. Uploads are saved to
            public/images/property.
          </span>
        </div>

        <textarea
          id="add-property-images"
          value={form.imagesText}
          onChange={(event) => updateField("imagesText", event.target.value)}
          className="min-h-24 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-gold focus:ring-3 focus:ring-gold/15"
          placeholder={"Or paste image URLs (one per line):\nhttps://example.com/photo-1.jpg"}
        />

        {galleryImages.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {galleryImages.map((source) => (
              <div
                key={source}
                className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted"
              >
                <PropertyImage
                  src={source}
                  alt="Gallery preview"
                  sizes="(max-width: 640px) 50vw, 200px"
                  imageClassName="object-cover"
                  fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
                />
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() => removeGalleryImage(source)}
                  className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-colors hover:bg-background"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {uploadError && (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          {uploadError}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-sm text-foreground">
          <input
            type="checkbox"
            checked={form.isFeatured}
            onChange={(event) =>
              updateField("isFeatured", event.target.checked)
            }
            className="size-4 accent-primary"
          />
          Featured property
        </label>
        <label className="flex items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-sm text-foreground">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={(event) =>
              updateField("isPublished", event.target.checked)
            }
            className="size-4 accent-primary"
          />
          Published on public site
        </label>
      </div>

      {formError && (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          {formError}
        </p>
      )}

      {createdProperty && (
        <p className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2.5 text-sm text-foreground">
          <span className="font-semibold">{createdProperty.title}</span> was
          created.{" "}
          <Link
            href="/dashboard/admin/properties"
            className="font-semibold text-primary underline underline-offset-4"
          >
            View properties
          </Link>
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setForm(initialFormState);
            setFormError("");
            setCreatedProperty(null);
          }}
          disabled={createMutation.isPending}
        >
          Reset
        </Button>
        <Button
          type="submit"
          disabled={createMutation.isPending}
          className="bg-primary text-white hover:bg-primary-hover"
        >
          {createMutation.isPending ? (
            <Loader2 aria-hidden="true" className="animate-spin" />
          ) : (
            <Plus aria-hidden="true" />
          )}
          {createMutation.isPending ? "Adding property…" : "Add property"}
        </Button>
      </div>
    </form>
  );
}
