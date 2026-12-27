"use client";

import { FormEvent, useEffect, useState } from "react";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import PropertyCard from "@/components/public/home/PropertyCard";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import {
  usePublicProperties,
  usePublicPropertyFilterOptions,
} from "@/hooks/use-public-properties";
import type {
  PropertyFilterOptions,
  PropertyStatus,
  PropertyType,
  PublicPropertiesResult,
} from "@/lib/types/property.types";
import { formatLocationLabel } from "@/lib/property-format";
import { useLocale } from "@/lib/providers/locale-provider";

const pageSize = 9;

export interface PropertiesInitialFilters {
  search: string;
  type: PropertyType | "";
  status: PropertyStatus | "";
  categorySlug: string;
  locationSlug: string;
}

const emptyInitialFilters: PropertiesInitialFilters = {
  search: "",
  type: "",
  status: "",
  categorySlug: "",
  locationSlug: "",
};

export default function PropertiesPage({
  initialData,
  filterOptions,
  initialFilters = emptyInitialFilters,
}: {
  initialData?: PublicPropertiesResult;
  filterOptions?: PropertyFilterOptions;
  initialFilters?: PropertiesInitialFilters;
}) {
  const { locale, messages } = useLocale();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState(initialFilters.search);
  const [search, setSearch] = useState(initialFilters.search);
  const [type, setType] = useState<PropertyType | "">(initialFilters.type);
  const [status, setStatus] = useState<PropertyStatus | "">(
    initialFilters.status,
  );
  const [categorySlug, setCategorySlug] = useState(initialFilters.categorySlug);
  const [locationSlug, setLocationSlug] = useState(initialFilters.locationSlug);
  const optionsQuery = usePublicPropertyFilterOptions(filterOptions);
  const categories = optionsQuery.data?.categories ?? [];
  const locations = optionsQuery.data?.locations ?? [];

  const filters = {
    page,
    limit: pageSize,
    ...(search && { search }),
    ...(type && { type }),
    ...(status && { status }),
    ...(categorySlug && { categorySlug }),
    ...(locationSlug && { locationSlug }),
  };
  const matchesInitialFilters =
    page === 1 &&
    search === initialFilters.search &&
    type === initialFilters.type &&
    status === initialFilters.status &&
    categorySlug === initialFilters.categorySlug &&
    locationSlug === initialFilters.locationSlug;
  const { data, isPending, isError, error, refetch } = usePublicProperties(
    filters,
    matchesInitialFilters ? initialData : undefined,
  );

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (type) params.set("type", type);
    if (status) params.set("status", status);
    if (categorySlug) params.set("categorySlug", categorySlug);
    if (locationSlug) params.set("locationSlug", locationSlug);
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );
  }, [search, type, status, categorySlug, locationSlug]);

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
    setCategorySlug("");
    setLocationSlug("");
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background px-5 pb-24 pt-32 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1320px]">
          <div className="mb-10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
              {messages.listing.eyebrow}
            </p>
            <h1 className="mt-3 font-serif text-4xl text-foreground sm:text-5xl">
              {messages.listing.title}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
              {messages.listing.description}
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="mb-8 grid gap-4 rounded-[6px] bg-card p-5 shadow-[0_8px_28px_rgba(26,42,33,0.045)] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[minmax(200px,1fr)_repeat(4,minmax(140px,165px))_auto_auto] xl:items-end"
          >
            <label className="text-xs font-medium text-muted-foreground">
              {messages.listing.searchLabel}
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder={messages.listing.searchPlaceholder}
                className="mt-2 h-11 w-full rounded border border-border px-3 text-sm text-foreground outline-none focus:border-gold"
              />
            </label>
            <label className="text-xs font-medium text-muted-foreground">
              {messages.listing.category}
              <select
                value={categorySlug}
                onChange={(event) => {
                  setPage(1);
                  setCategorySlug(event.target.value);
                }}
                className="mt-2 h-11 w-full rounded border border-border bg-card px-3 text-sm text-foreground outline-none focus:border-gold"
              >
                <option value="">{messages.listing.allCategories}</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium text-muted-foreground">
              {messages.listing.location}
              <select
                value={locationSlug}
                onChange={(event) => {
                  setPage(1);
                  setLocationSlug(event.target.value);
                }}
                className="mt-2 h-11 w-full rounded border border-border bg-card px-3 text-sm text-foreground outline-none focus:border-gold"
              >
                <option value="">{messages.listing.allLocations}</option>
                {locations.map((location) => (
                  <option key={location.id} value={location.slug}>
                    {formatLocationLabel(location)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium text-muted-foreground">
              {messages.listing.type}
              <select
                value={type}
                onChange={(event) => {
                  setPage(1);
                  setType(event.target.value as PropertyType | "");
                }}
                className="mt-2 h-11 w-full rounded border border-border bg-card px-3 text-sm text-foreground outline-none focus:border-gold"
              >
                <option value="">{messages.listing.allTypes}</option>
                <option value="RESIDENTIAL">{messages.listing.residential}</option>
                <option value="COMMERCIAL">{messages.listing.commercial}</option>
                <option value="LAND">{messages.listing.land}</option>
              </select>
            </label>
            <label className="text-xs font-medium text-muted-foreground">
              {messages.listing.status}
              <select
                value={status}
                onChange={(event) => {
                  setPage(1);
                  setStatus(event.target.value as PropertyStatus | "");
                }}
                className="mt-2 h-11 w-full rounded border border-border bg-card px-3 text-sm text-foreground outline-none focus:border-gold"
              >
                <option value="">{messages.listing.allStatuses}</option>
                <option value="UPCOMING">{messages.listing.upcoming}</option>
                <option value="ONGOING">{messages.listing.ongoing}</option>
                <option value="COMPLETED">{messages.listing.completed}</option>
              </select>
            </label>
            <button
              type="submit"
              className="h-11 rounded bg-primary px-5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-primary-hover"
            >
              {messages.listing.search}
            </button>
            <button
              type="button"
              onClick={clearFilters}
              className="h-11 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-primary-text underline-offset-4 hover:underline"
            >
              {messages.listing.clear}
            </button>
          </form>

          {data && (
            <p className="mb-5 text-xs text-muted-foreground" aria-live="polite">
              {new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-BD").format(data.meta.total)}{" "}
              {data.meta.total === 1
                ? messages.listing.propertySingular
                : messages.listing.propertyPlural}
            </p>
          )}

          {isPending && (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: pageSize }, (_, index) => (
                <div
                  key={index}
                  aria-hidden="true"
                  className="animate-pulse overflow-hidden rounded-[6px] bg-card"
                >
                  <div className="aspect-[1.42] bg-muted" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-1/3 rounded bg-muted" />
                    <div className="h-6 w-2/3 rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {isError && (
            <div
              role="alert"
              className="rounded bg-card p-6 text-sm text-destructive"
            >
              <p>
                {messages.listing.loadError}{" "}
                {error instanceof Error
                  ? error.message
                  : messages.listing.tryAgain}
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-3 font-semibold underline"
              >
                {messages.listing.tryAgain}
              </button>
            </div>
          )}

          {!isPending && !isError && data?.properties.length === 0 && (
            <p className="rounded bg-card px-6 py-12 text-center text-sm text-muted-foreground">
              {messages.listing.empty}
            </p>
          )}

          {!isPending && !isError && data && data.properties.length > 0 && (
            <>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {data.properties.map((property, index) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    priority={index === 0}
                  />
                ))}
              </div>
              <nav
                aria-label={messages.listing.paginationLabel}
                className="mt-10 flex items-center justify-center gap-5"
              >
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded border border-border px-4 py-2 text-xs font-semibold text-primary-text disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {messages.listing.previous}
                </button>
                <span className="text-xs text-muted-foreground">
                  {messages.listing.page}{" "}
                  {new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-BD").format(data.meta.page)}{" "}
                  {messages.listing.of}{" "}
                  {new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-BD").format(Math.max(data.meta.totalPages, 1))}
                </span>
                <button
                  type="button"
                  disabled={page >= data.meta.totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded border border-border px-4 py-2 text-xs font-semibold text-primary-text disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {messages.listing.next}
                </button>
              </nav>
            </>
          )}
        </div>
      </main>
      <Footer
        locale={locale}
        messages={messages.footer}
        homeLabel={messages.navigation.homeLabel}
      />
      <FloatingContactButtons />
    </>
  );
}
