"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { AdminLocationDialog } from "@/components/admin/admin-location-dialog";
import { PropertyBrochureField } from "@/components/admin/property-brochure-field";
import { PropertyImageField } from "@/components/admin/property-image-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useAdminPropertyOptions,
  useCreateAdminProperty,
  useUpdateAdminProperty,
} from "@/hooks/use-admin-properties";
import { ApiError } from "@/lib/api-client";
import {
  formatLocationLabel,
  getPropertyAmenities,
} from "@/lib/property-format";
import {
  EMPTY_PROPERTY_FORM_VALUES,
  PROPERTY_STATUSES,
  PROPERTY_TYPES,
  buildPropertyPayload,
  formatPropertyEnumLabel,
  toPropertyFormValues,
  type PropertyFormValues,
} from "@/lib/property-form";
import type {
  Amenity,
  Property,
  PropertyStatus,
  PropertyType,
} from "@/lib/types/property.types";

interface PropertyFormProps {
  property?: Property;
  onCancel?: () => void;
  onSaved?: (property: Property) => void;
}

const fieldClassName =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none transition-colors focus:border-gold focus:ring-3 focus:ring-gold/15 disabled:cursor-not-allowed disabled:opacity-60";

const selectClassName =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none transition-colors focus:border-gold focus:ring-3 focus:ring-gold/15 disabled:cursor-not-allowed disabled:opacity-60";

function createEmptyFormValues(): PropertyFormValues {
  return { ...EMPTY_PROPERTY_FORM_VALUES, amenityIds: [] };
}

function mergeAmenities(
  options: Amenity[] | undefined,
  property: Property | undefined,
) {
  const amenities = new Map<string, Amenity>();

  for (const amenity of options ?? []) {
    amenities.set(amenity.id, amenity);
  }

  if (property) {
    for (const amenity of getPropertyAmenities(property)) {
      amenities.set(amenity.id, amenity);
    }
  }

  return Array.from(amenities.values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}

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

export function PropertyForm({
  property,
  onCancel,
  onSaved,
}: PropertyFormProps) {
  const isEditing = Boolean(property);
  const createMutation = useCreateAdminProperty();
  const updateMutation = useUpdateAdminProperty();
  const optionsQuery = useAdminPropertyOptions();
  const categories =
    optionsQuery.data?.categories ?? (property ? [property.category] : []);
  const locations =
    optionsQuery.data?.locations ?? (property ? [property.location] : []);
  const amenities = mergeAmenities(optionsQuery.data?.amenities, property);
  const [form, setForm] = useState<PropertyFormValues>(() =>
    property ? toPropertyFormValues(property) : createEmptyFormValues(),
  );
  const [formError, setFormError] = useState("");
  const [isLocationDialogOpen, setIsLocationDialogOpen] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [isUploadingFloorPlans, setIsUploadingFloorPlans] = useState(false);
  const [isUploadingBrochure, setIsUploadingBrochure] = useState(false);
  const [createdProperty, setCreatedProperty] = useState<{
    title: string;
    slug: string;
  } | null>(null);
  const isSaving = createMutation.isPending || updateMutation.isPending;
  const isUploading =
    isUploadingImages || isUploadingFloorPlans || isUploadingBrochure;

  function updateField<Key extends keyof PropertyFormValues>(
    key: Key,
    value: PropertyFormValues[Key],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleAmenity(amenityId: string) {
    setForm((current) => ({
      ...current,
      amenityIds: current.amenityIds.includes(amenityId)
        ? current.amenityIds.filter((id) => id !== amenityId)
        : [...current.amenityIds, amenityId],
    }));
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

    let payload: ReturnType<typeof buildPropertyPayload>;

    try {
      payload = buildPropertyPayload(form);
    } catch (validationError) {
      setFormError(
        validationError instanceof Error
          ? validationError.message
          : "Please check the entered values.",
      );
      return;
    }

    try {
      if (property) {
        const updated = await updateMutation.mutateAsync({
          slug: property.slug,
          payload,
        });
        toast.success("Property updated successfully.");
        onSaved?.(updated);
      } else {
        const created = await createMutation.mutateAsync(payload);
        toast.success("Property created successfully.");
        setForm(createEmptyFormValues());
        setCreatedProperty({ title: created.title, slug: created.slug });
        onSaved?.(created);
      }
    } catch (saveError) {
      setFormError(
        saveError instanceof ApiError
          ? saveError.message
          : saveError instanceof Error
            ? saveError.message
            : isEditing
              ? "Unable to update this property. Please try again."
              : "Unable to create the property. Please try again.",
      );
    }
  }

  function handleReset() {
    setForm(createEmptyFormValues());
    setFormError("");
    setCreatedProperty(null);
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-8">
        <section className="space-y-4">
          <SectionHeading title="Basic information" />
          {isEditing && property ? (
            <div className="grid gap-1 rounded-lg bg-background px-3 py-2.5 text-xs text-muted-foreground sm:grid-cols-2">
              <p>
                <span className="font-semibold text-foreground">Slug:</span>{" "}
                <code>{property.slug}</code>
              </p>
              <p>
                <span className="font-semibold text-foreground">Created:</span>{" "}
                {new Intl.DateTimeFormat("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }).format(new Date(property.createdAt))}
              </p>
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="property-title">Title</Label>
            <Input
              id="property-title"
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
            <Label htmlFor="property-description">Description</Label>
            <textarea
              id="property-description"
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
              <Label htmlFor="property-type">Type</Label>
              <select
                id="property-type"
                value={form.type}
                onChange={(event) =>
                  updateField("type", event.target.value as PropertyType)
                }
                className={selectClassName}
              >
                {PROPERTY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {formatPropertyEnumLabel(type)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-status">Status</Label>
              <select
                id="property-status"
                value={form.status}
                onChange={(event) =>
                  updateField("status", event.target.value as PropertyStatus)
                }
                className={selectClassName}
              >
                {PROPERTY_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {formatPropertyEnumLabel(status)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-category">Category</Label>
              <select
                id="property-category"
                value={form.categoryId}
                onChange={(event) => updateField("categoryId", event.target.value)}
                className={selectClassName}
                disabled={optionsQuery.isPending}
                required
              >
                <option value="">
                  {optionsQuery.isPending
                    ? "Loading categories…"
                    : "Select a category"}
                </option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="property-location">Location</Label>
                <button
                  type="button"
                  onClick={() => setIsLocationDialogOpen(true)}
                  disabled={!optionsQuery.data}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary-text underline-offset-4 hover:underline disabled:opacity-50"
                >
                  <Plus size={13} aria-hidden="true" />
                  Add new location
                </button>
              </div>
              <select
                id="property-location"
                value={form.locationId}
                onChange={(event) => updateField("locationId", event.target.value)}
                className={selectClassName}
                disabled={optionsQuery.isPending}
                required
              >
                <option value="">
                  {optionsQuery.isPending
                    ? "Loading locations…"
                    : "Select a location"}
                </option>
                {locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {formatLocationLabel(location)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-price">Price</Label>
              <Input
                id="property-price"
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
              <Label htmlFor="property-area">Area</Label>
              <Input
                id="property-area"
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
              <Label htmlFor="property-bedrooms">Bedrooms</Label>
              <Input
                id="property-bedrooms"
                type="number"
                min={0}
                step={1}
                value={form.bedrooms}
                onChange={(event) => updateField("bedrooms", event.target.value)}
                className={fieldClassName}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-bathrooms">Bathrooms</Label>
              <Input
                id="property-bathrooms"
                type="number"
                min={0}
                step={1}
                value={form.bathrooms}
                onChange={(event) => updateField("bathrooms", event.target.value)}
                className={fieldClassName}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="property-address">Address</Label>
              <Input
                id="property-address"
                value={form.address}
                onChange={(event) => updateField("address", event.target.value)}
                className={fieldClassName}
                placeholder="Street address / project site address"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="property-coordinates">
                Google Maps position (optional)
              </Label>
              <Input
                id="property-coordinates"
                value={form.coordinates}
                onChange={(event) =>
                  updateField("coordinates", event.target.value)
                }
                aria-describedby="property-coordinates-help"
                className={fieldClassName}
                placeholder="23.835919, 90.376654"
              />
              <p
                id="property-coordinates-help"
                className="text-xs leading-5 text-muted-foreground"
              >
                In Google Maps, right-click the site and click the numbers to copy
                them. Without a position, the map searches for the address.
              </p>
            </div>
          </div>

          {optionsQuery.isError ? (
            <p role="alert" className="text-xs text-destructive">
              Could not load categories, locations, or amenities.{" "}
              <button
                type="button"
                onClick={() => void optionsQuery.refetch()}
                className="font-semibold underline underline-offset-4"
              >
                Retry
              </button>
            </p>
          ) : null}
        </section>

        <section className="space-y-4">
          <SectionHeading
            title="Project information"
            description="Design team, launch and expected completion details."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="property-design-consultant">Design consultant</Label>
              <Input
                id="property-design-consultant"
                value={form.designConsultant}
                onChange={(event) =>
                  updateField("designConsultant", event.target.value)
                }
                className={fieldClassName}
                placeholder="Architect or design consultant"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-launch-date">Launch date</Label>
              <Input
                id="property-launch-date"
                type="date"
                value={form.launchDate}
                onChange={(event) => updateField("launchDate", event.target.value)}
                className={fieldClassName}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-completion-date">Completion date</Label>
              <Input
                id="property-completion-date"
                type="date"
                value={form.completionDate}
                onChange={(event) =>
                  updateField("completionDate", event.target.value)
                }
                className={fieldClassName}
              />
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeading
            title="Land, building and units"
            description="Site area, building structure, facilities, and unit counts."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="property-land-area">Land area</Label>
              <Input
                id="property-land-area"
                type="number"
                min={0}
                step="0.01"
                value={form.landArea}
                onChange={(event) => updateField("landArea", event.target.value)}
                className={fieldClassName}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-land-area-unit">Land area unit</Label>
              <Input
                id="property-land-area-unit"
                value={form.landAreaUnit}
                onChange={(event) =>
                  updateField("landAreaUnit", event.target.value)
                }
                className={fieldClassName}
                placeholder="KATHA"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-building-count">
                Number of buildings
              </Label>
              <Input
                id="property-building-count"
                type="number"
                min={0}
                step={1}
                value={form.buildingCount}
                onChange={(event) =>
                  updateField("buildingCount", event.target.value)
                }
                className={fieldClassName}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-total-floors">
                Number of levels / stories
              </Label>
              <Input
                id="property-total-floors"
                type="number"
                min={0}
                step={1}
                value={form.totalFloors}
                onChange={(event) => updateField("totalFloors", event.target.value)}
                className={fieldClassName}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-building-structure">
                Building structure
              </Label>
              <Input
                id="property-building-structure"
                value={form.buildingStructure}
                onChange={(event) =>
                  updateField("buildingStructure", event.target.value)
                }
                className={fieldClassName}
                placeholder="e.g. RCC frame"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-basement-area">Basement area</Label>
              <Input
                id="property-basement-area"
                type="number"
                min={0}
                step="0.01"
                value={form.basementArea}
                onChange={(event) =>
                  updateField("basementArea", event.target.value)
                }
                className={fieldClassName}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-parking-count">
                Number of parking spaces
              </Label>
              <Input
                id="property-parking-count"
                type="number"
                min={0}
                step={1}
                value={form.parkingCount}
                onChange={(event) =>
                  updateField("parkingCount", event.target.value)
                }
                className={fieldClassName}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-lift-count">Number of lifts</Label>
              <Input
                id="property-lift-count"
                type="number"
                min={0}
                step={1}
                value={form.liftCount}
                onChange={(event) => updateField("liftCount", event.target.value)}
                className={fieldClassName}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-staircase-count">
                Number of staircases
              </Label>
              <Input
                id="property-staircase-count"
                type="number"
                min={0}
                step={1}
                value={form.staircaseCount}
                onChange={(event) =>
                  updateField("staircaseCount", event.target.value)
                }
                className={fieldClassName}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-units-per-floor">Units per floor</Label>
              <Input
                id="property-units-per-floor"
                type="number"
                min={0}
                step={1}
                value={form.unitsPerFloor}
                onChange={(event) =>
                  updateField("unitsPerFloor", event.target.value)
                }
                className={fieldClassName}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-total-units">Total units</Label>
              <Input
                id="property-total-units"
                type="number"
                min={0}
                step={1}
                value={form.totalUnits}
                onChange={(event) => updateField("totalUnits", event.target.value)}
                className={fieldClassName}
              />
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeading
            title="Amenities and facilities"
            description="Select every facility available in this property. Selected amenities are saved as property relationships."
          />

          {optionsQuery.isPending ? (
            <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 size={15} aria-hidden="true" className="animate-spin" />
              Loading amenities…
            </p>
          ) : amenities.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border bg-background px-4 py-5 text-sm text-muted-foreground">
              No amenities are available in the database yet. Add amenities first,
              then assign them to properties.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {amenities.map((amenity) => {
                const checked = form.amenityIds.includes(amenity.id);

                return (
                  <label
                    key={amenity.id}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                      checked
                        ? "border-gold bg-gold/10 text-foreground"
                        : "border-border bg-background text-muted-foreground hover:border-gold/50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAmenity(amenity.id)}
                      className="size-4 accent-primary"
                    />
                    <span>{amenity.name}</span>
                  </label>
                );
              })}
            </div>
          )}

          {form.amenityIds.length > 0 ? (
            <p className="text-xs text-muted-foreground">
              {form.amenityIds.length} amenit
              {form.amenityIds.length === 1 ? "y" : "ies"} selected.
            </p>
          ) : null}
        </section>

        <section className="space-y-5">
          <SectionHeading
            title="Media"
            description="The first image is the cover photo, and the order is used on the property page. Floor plans, video and brochure only appear publicly when added."
          />

          <PropertyImageField
            id="property-images"
            label="Property images"
            itemLabel="image"
            purpose="property"
            firstItemBadge="Cover"
            value={form.imagesText}
            onChange={(update) =>
              setForm((current) => ({
                ...current,
                imagesText: update(current.imagesText),
              }))
            }
            onUploadingChange={setIsUploadingImages}
          />

          <PropertyImageField
            id="property-floor-plans"
            label="Floor plans (optional)"
            itemLabel="floor plan"
            purpose="floor-plan"
            value={form.floorPlansText}
            onChange={(update) =>
              setForm((current) => ({
                ...current,
                floorPlansText: update(current.floorPlansText),
              }))
            }
            onUploadingChange={setIsUploadingFloorPlans}
          />

          <div className="space-y-2">
            <Label htmlFor="property-video">YouTube video link (optional)</Label>
            <Input
              id="property-video"
              type="url"
              value={form.videoUrl}
              onChange={(event) => updateField("videoUrl", event.target.value)}
              className={fieldClassName}
              placeholder="https://www.youtube.com/watch?v=…"
            />
          </div>

          <PropertyBrochureField
            value={form.brochureUrl}
            onChange={(url) => updateField("brochureUrl", url)}
            onUploadingChange={setIsUploadingBrochure}
          />
        </section>

        {isEditing ? (
          <p className="rounded-lg border border-border bg-background px-4 py-3 text-sm text-muted-foreground">
            Construction progress has its own screen.{" "}
            <Link
              href="/dashboard/admin/construction-status"
              className="font-semibold text-primary-text underline underline-offset-4"
            >
              Manage construction status
            </Link>
          </p>
        ) : null}

        <section className="space-y-4">
          <SectionHeading title="Publishing" />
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
        </section>

        {formError ? (
          <p
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
          >
            {formError}
          </p>
        ) : null}

        {createdProperty ? (
          <p className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2.5 text-sm text-foreground">
            <span className="font-semibold">{createdProperty.title}</span> was
            created.{" "}
            <Link
              href="/dashboard/admin/properties"
              className="font-semibold text-primary-text underline underline-offset-4"
            >
              View properties
            </Link>
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
          {isEditing ? (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSaving}
            >
              Cancel
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              disabled={isSaving}
            >
              Reset
            </Button>
          )}
          <Button
            type="submit"
            disabled={isSaving || isUploading}
            className="bg-primary text-white hover:bg-primary-hover"
          >
            {isSaving ? (
              <Loader2 aria-hidden="true" className="animate-spin" />
            ) : (
              <Plus aria-hidden="true" />
            )}
            {isSaving
              ? isEditing
                ? "Saving…"
                : "Adding property…"
              : isEditing
                ? "Save changes"
                : "Add property"}
          </Button>
        </div>
      </form>

      <AdminLocationDialog
        open={isLocationDialogOpen}
        onOpenChange={setIsLocationDialogOpen}
        onCreated={(location) => updateField("locationId", location.id)}
      />
    </>
  );
}
