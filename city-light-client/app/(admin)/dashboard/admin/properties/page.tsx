"use client";

import { useState, type FormEvent } from "react";
import { RefreshCw } from "lucide-react";
import { AdminPropertyCard } from "@/components/admin/admin-property-card";
import { Button } from "@/components/ui/button";
import {
  useAdminProperties,
  useAdminPropertyOptions,
} from "@/hooks/use-admin-properties";
import type { AdminPropertyFilters } from "@/lib/admin-property-service";
import { formatLocationLabel } from "@/lib/property-format";
import type {
  PropertyStatus,
  PropertyType,
} from "@/lib/types/property.types";

const pageSize = 9;

const filterClassName =
  "mt-2 h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none transition-colors focus:border-gold";

export default function AdminPropertiesPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [type, setType] = useState<PropertyType | "">("");
  const [status, setStatus] = useState<PropertyStatus | "">("");
  const [published, setPublished] = useState<"" | "true" | "false">("");
  const [categoryId, setCategoryId] = useState("");
  const [locationId, setLocationId] = useState("");
  const optionsQuery = useAdminPropertyOptions();
  const categories = optionsQuery.data?.categories ?? [];
  const locations = optionsQuery.data?.locations ?? [];

  const filters: AdminPropertyFilters = {
    page,
    limit: pageSize,
    ...(search && { search }),
    ...(type && { type }),
    ...(status && { status }),
    ...(published && { isPublished: published === "true" }),
    ...(categoryId && { categoryId }),
    ...(locationId && { locationId }),
  };

  const { data, isPending, isError, error, isFetching, refetch } =
    useAdminProperties(filters);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  function clearFilters() {
    setPage(1);
    setSearchInput("");
    setSearch("");
    setType("");
    setStatus("");
    setPublished("");
    setCategoryId("");
    setLocationId("");
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Admin workspace
          </p>
          <h1 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">
            Property listings
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            Review every property, update listing details, or remove a property
            from the database.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isFetching}
          onClick={() => void refetch()}
          className="h-9 w-fit border-border text-primary-text"
        >
          <RefreshCw
            aria-hidden="true"
            className={isFetching ? "animate-spin" : undefined}
          />
          {isFetching ? "Refreshing…" : "Refresh"}
        </Button>
      </header>

      <form
        onSubmit={handleSearch}
        className="grid items-end gap-3 rounded-xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        <label className="text-xs font-medium text-muted-foreground">
          Search
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Title, description, or address"
            className={filterClassName}
          />
        </label>

        <label className="text-xs font-medium text-muted-foreground">
          Category
          <select
            value={categoryId}
            onChange={(event) => {
              setPage(1);
              setCategoryId(event.target.value);
            }}
            className={filterClassName}
            disabled={optionsQuery.isPending}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs font-medium text-muted-foreground">
          Location
          <select
            value={locationId}
            onChange={(event) => {
              setPage(1);
              setLocationId(event.target.value);
            }}
            className={filterClassName}
            disabled={optionsQuery.isPending}
          >
            <option value="">All locations</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {formatLocationLabel(location)}
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs font-medium text-muted-foreground">
          Type
          <select
            value={type}
            onChange={(event) => {
              setPage(1);
              setType(event.target.value as PropertyType | "");
            }}
            className={filterClassName}
          >
            <option value="">All types</option>
            <option value="RESIDENTIAL">Residential</option>
            <option value="COMMERCIAL">Commercial</option>
            <option value="LAND">Land</option>
          </select>
        </label>

        <label className="text-xs font-medium text-muted-foreground">
          Status
          <select
            value={status}
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value as PropertyStatus | "");
            }}
            className={filterClassName}
          >
            <option value="">All statuses</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="ONGOING">Ongoing</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </label>

        <label className="text-xs font-medium text-muted-foreground">
          Publication
          <select
            value={published}
            onChange={(event) => {
              setPage(1);
              setPublished(event.target.value as "" | "true" | "false");
            }}
            className={filterClassName}
          >
            <option value="">All</option>
            <option value="true">Published</option>
            <option value="false">Draft</option>
          </select>
        </label>

        <button
          type="submit"
          className="h-10 w-full rounded-lg bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Apply filters
        </button>
        <button
          type="button"
          onClick={clearFilters}
          className="h-10 w-full rounded-lg border border-border bg-background px-5 text-sm font-medium text-primary-text transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Clear filters
        </button>
      </form>

      {data && (
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {data.meta.total} {data.meta.total === 1 ? "property" : "properties"}
          {isFetching ? " · Updating…" : ""}
        </p>
      )}

      {isPending && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: pageSize }, (_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="animate-pulse overflow-hidden rounded-xl border border-border bg-card"
            >
              <div className="aspect-[1.55] bg-muted" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-1/3 rounded bg-muted" />
                <div className="h-6 w-2/3 rounded bg-muted" />
                <div className="h-3 w-full rounded bg-muted" />
                <div className="h-9 w-full rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      )}

      {isError && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-card p-6 text-sm text-destructive"
        >
          <p>
            Could not load properties:{" "}
            {error instanceof Error ? error.message : "Please try again."}
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {!isPending && !isError && data?.properties.length === 0 && (
        <p className="rounded-xl border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
          No properties match those filters.
        </p>
      )}

      {!isPending && !isError && data && data.properties.length > 0 && (
        <>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {data.properties.map((property) => (
              <AdminPropertyCard key={property.id} property={property} />
            ))}
          </div>

          <nav
            aria-label="Admin property pages"
            className="flex items-center justify-center gap-5 pt-2"
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="border-border text-primary-text"
            >
              Previous
            </Button>
            <span className="text-xs text-muted-foreground">
              Page {data.meta.page} of {Math.max(data.meta.totalPages, 1)}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= data.meta.totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="border-border text-primary-text"
            >
              Next
            </Button>
          </nav>
        </>
      )}
    </div>
  );
}
