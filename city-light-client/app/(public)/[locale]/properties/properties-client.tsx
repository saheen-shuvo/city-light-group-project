"use client";

import { FormEvent, useEffect, useState, type ReactNode } from "react";
import { ChevronDown, RotateCcw, Search } from "lucide-react";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import PortfolioCard from "@/components/public/property/portfolio-card";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import PageHero from "@/components/public/shared/PageHero";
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
import {
  formatLocationLabel,
  localizedTermName,
} from "@/lib/property-format";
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

const controlClassName =
  "h-11 w-full min-w-0 rounded-md border bg-background text-base text-foreground outline-none transition-colors duration-200 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 md:text-sm";
const idleClassName = "border-foreground/20 hover:border-foreground/40";
const activeClassName = "border-gold bg-gold/10 font-medium";
const gridClassName = "grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7";
const pageButtonClassName =
  "min-h-11 rounded-md border border-foreground/20 px-5 text-xs font-semibold text-primary-text outline-none transition-colors hover:border-gold focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40";

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="min-w-0 text-xs font-medium text-muted-foreground">
      {label}
      <span className="relative mt-1.5 block">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${controlClassName} appearance-none truncate pl-3 pr-8 ${value ? activeClassName : idleClassName}`}
        >
          {children}
        </select>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
        />
      </span>
    </label>
  );
}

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

  const activeCount = [search, type, status, categorySlug, locationSlug].filter(
    Boolean,
  ).length;
  const canReset = activeCount > 0 || searchInput !== "";
  const numberFormat = new Intl.NumberFormat(
    locale === "bn" ? "bn-BD" : "en-BD",
  );
  const text = messages.listing;

  // Changes a dropdown filter and returns to the first page.
  function select(apply: (value: string) => void) {
    return (value: string) => {
      setPage(1);
      apply(value);
    };
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background">
        <PageHero
          textScrim
          image="/images/properties/header.webp"
          imagePosition="center 45%"
          eyebrow={text.eyebrow}
          title={text.title}
          description={text.description}
        />

        <div className="px-5 pb-20 pt-10 sm:px-8 sm:pb-24 sm:pt-12 lg:px-12">
          <div className="mx-auto max-w-[1180px]">
            <form
              role="search"
              aria-label={text.searchLabel}
              onSubmit={handleSearch}
              className="rounded-xl border border-border bg-card p-4 shadow-[var(--property-card-shadow)] sm:p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative min-w-0 flex-1">
                  <Search
                    size={17}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    type="search"
                    aria-label={text.searchLabel}
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                    placeholder={text.searchPlaceholder}
                    className={`${controlClassName} pl-10 pr-3 placeholder:text-muted-foreground ${search ? activeClassName : idleClassName}`}
                  />
                </div>
                <button
                  type="submit"
                  className="h-11 shrink-0 rounded-md bg-primary px-8 text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground outline-none transition-colors hover:bg-primary-hover focus-visible:ring-3 focus-visible:ring-ring/60 dark:bg-gold dark:text-gold-foreground dark:hover:bg-gold-soft"
                >
                  {text.search}
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto] lg:items-end">
                <FilterSelect
                  label={text.category}
                  value={categorySlug}
                  onChange={select(setCategorySlug)}
                >
                  <option value="">{text.allCategories}</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.slug}>
                      {localizedTermName(
                        category,
                        messages.property.categoryNames,
                        locale,
                      )}
                    </option>
                  ))}
                </FilterSelect>
                <FilterSelect
                  label={text.location}
                  value={locationSlug}
                  onChange={select(setLocationSlug)}
                >
                  <option value="">{text.allLocations}</option>
                  {locations.map((location) => (
                    <option key={location.id} value={location.slug}>
                      {formatLocationLabel(location)}
                    </option>
                  ))}
                </FilterSelect>
                <FilterSelect
                  label={text.type}
                  value={type}
                  onChange={select((value) => setType(value as PropertyType | ""))}
                >
                  <option value="">{text.allTypes}</option>
                  <option value="RESIDENTIAL">{text.residential}</option>
                  <option value="COMMERCIAL">{text.commercial}</option>
                  <option value="LAND">{text.land}</option>
                </FilterSelect>
                <FilterSelect
                  label={text.status}
                  value={status}
                  onChange={select((value) =>
                    setStatus(value as PropertyStatus | ""),
                  )}
                >
                  <option value="">{text.allStatuses}</option>
                  <option value="UPCOMING">{text.upcoming}</option>
                  <option value="ONGOING">{text.ongoing}</option>
                  <option value="COMPLETED">{text.completed}</option>
                </FilterSelect>
                <button
                  type="button"
                  onClick={clearFilters}
                  disabled={!canReset}
                  className="col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-md px-3 text-xs font-semibold text-primary-text outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default disabled:opacity-45 disabled:hover:bg-transparent lg:col-span-1"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  {text.clear}
                  {activeCount > 0 ? (
                    <span className="inline-flex size-5 items-center justify-center rounded-full bg-gold-soft text-[11px] text-gold-foreground">
                      {numberFormat.format(activeCount)}
                    </span>
                  ) : null}
                </button>
              </div>
            </form>

            <section aria-labelledby="property-results-title" className="mt-10">
              <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-border pb-3">
                <h2
                  id="property-results-title"
                  className="font-serif text-2xl leading-snug text-foreground"
                >
                  {text.resultsHeading}
                </h2>
                <p role="status" className="text-sm text-muted-foreground">
                  {data
                    ? `${numberFormat.format(data.meta.total)}${locale === "bn" ? "" : " "}${
                        data.meta.total === 1
                          ? text.propertySingular
                          : text.propertyPlural
                      }`
                    : null}
                </p>
              </div>

              {isPending && (
                <div className={gridClassName}>
                  {Array.from({ length: 6 }, (_, index) => (
                    <div
                      key={index}
                      aria-hidden="true"
                      className="animate-pulse overflow-hidden rounded-lg border border-border bg-card motion-reduce:animate-none"
                    >
                      <div className="aspect-[4/3] bg-muted" />
                      <div className="space-y-3 p-5 sm:p-6">
                        <div className="h-3 w-1/4 rounded bg-muted" />
                        <div className="h-7 w-3/4 rounded bg-muted" />
                        <div className="h-4 w-2/3 rounded bg-muted" />
                        <div className="h-4 w-full rounded bg-muted" />
                        <div className="h-3 w-2/5 rounded bg-muted" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {isError && (
                <div
                  role="alert"
                  className="rounded-xl border border-destructive/40 bg-card px-6 py-12 text-center"
                >
                  <p className="text-sm leading-7 text-destructive">
                    {text.loadError}{" "}
                    {error instanceof Error ? error.message : text.tryAgain}
                  </p>
                  <button
                    type="button"
                    onClick={() => void refetch()}
                    className={`mt-4 ${pageButtonClassName}`}
                  >
                    {text.tryAgain}
                  </button>
                </div>
              )}

              {!isPending && !isError && data?.properties.length === 0 && (
                <div className="rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
                  <Search
                    size={26}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="mx-auto text-gold"
                  />
                  <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground">
                    {text.empty}
                  </p>
                  {canReset ? (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className={`mt-5 ${pageButtonClassName}`}
                    >
                      {text.clear}
                    </button>
                  ) : null}
                </div>
              )}

              {!isPending && !isError && data && data.properties.length > 0 && (
                <div className={gridClassName}>
                  {data.properties.map((property) => (
                    <PortfolioCard key={property.id} property={property} />
                  ))}
                </div>
              )}

              {!isPending &&
                !isError &&
                data &&
                (data.meta.totalPages > 1 || page > 1) && (
                  <nav
                    aria-label={text.paginationLabel}
                    className="mt-10 flex flex-wrap items-center justify-center gap-4"
                  >
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((current) => current - 1)}
                      className={pageButtonClassName}
                    >
                      {text.previous}
                    </button>
                    <span className="text-xs text-muted-foreground">
                      {text.page} {numberFormat.format(data.meta.page)} {text.of}{" "}
                      {numberFormat.format(Math.max(data.meta.totalPages, 1))}
                    </span>
                    <button
                      type="button"
                      disabled={page >= data.meta.totalPages}
                      onClick={() => setPage((current) => current + 1)}
                      className={pageButtonClassName}
                    >
                      {text.next}
                    </button>
                  </nav>
                )}
            </section>
          </div>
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
