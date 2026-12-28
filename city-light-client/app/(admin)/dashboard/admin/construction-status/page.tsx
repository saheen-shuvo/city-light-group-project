"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { PlusCircle, RefreshCw } from "lucide-react";
import { AdminConstructionStatusCard } from "@/components/admin/admin-construction-status-card";
import { Button } from "@/components/ui/button";
import { useAdminConstructionStatuses } from "@/hooks/use-admin-construction-status";
import type {
  AdminConstructionStatusFilters,
  ConstructionPhase,
} from "@/lib/types/construction-status.types";

const pageSize = 9;

const filterClassName =
  "mt-2 h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none transition-colors focus:border-gold";

export default function AdminConstructionStatusPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [phase, setPhase] = useState<ConstructionPhase | "">("");
  const [published, setPublished] = useState<"" | "true" | "false">("");

  const filters: AdminConstructionStatusFilters = {
    page,
    limit: pageSize,
    ...(search && { search }),
    ...(phase && { phase }),
    ...(published && { isPublished: published === "true" }),
  };

  const { data, isPending, isError, error, isFetching, refetch } =
    useAdminConstructionStatuses(filters);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  function clearFilters() {
    setPage(1);
    setSearchInput("");
    setSearch("");
    setPhase("");
    setPublished("");
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Admin workspace
          </p>
          <h1 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">
            Construction status
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            Review published construction updates, inspect stage progress, and
            keep each property&apos;s site status current.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/admin/add-construction-status"
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
          >
            <PlusCircle size={16} aria-hidden="true" />
            Add construction status
          </Link>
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
            {isFetching ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
      </header>

      <form
        onSubmit={handleSearch}
        className="grid items-end gap-3 rounded-xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <label className="text-xs font-medium text-muted-foreground">
          Search
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Property title, slug, or location"
            className={filterClassName}
          />
        </label>

        <label className="text-xs font-medium text-muted-foreground">
          Phase
          <select
            value={phase}
            onChange={(event) => {
              setPage(1);
              setPhase(event.target.value as ConstructionPhase | "");
            }}
            className={filterClassName}
          >
            <option value="">All phases</option>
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

        <div className="flex gap-2">
          <button
            type="submit"
            className="h-10 flex-1 rounded-lg bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Apply filters
          </button>
          <button
            type="button"
            onClick={clearFilters}
            className="h-10 rounded-lg border border-border bg-background px-4 text-sm font-medium text-primary-text transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Clear
          </button>
        </div>
      </form>

      {data && (
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {data.meta.total}{" "}
          {data.meta.total === 1 ? "entry" : "entries"}
          {isFetching ? " · Updating..." : ""}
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
              <div className="aspect-[16/9] bg-muted" />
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
            Could not load construction statuses:{" "}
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

      {!isPending && !isError && data?.constructionStatuses.length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <h2 className="font-serif text-2xl text-foreground">
            {search || phase || published
              ? "No construction statuses match those filters."
              : "No construction statuses yet."}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted-foreground">
            Add a construction status for a property to publish its
            stage-by-stage progress on the public Construction Status page.
          </p>
          <Link
            href="/dashboard/admin/add-construction-status"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
          >
            <PlusCircle size={16} aria-hidden="true" />
            Add construction status
          </Link>
        </div>
      )}

      {!isPending && !isError && data && data.constructionStatuses.length > 0 && (
        <>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {data.constructionStatuses.map((item) => (
              <AdminConstructionStatusCard key={item.id} item={item} />
            ))}
          </div>

          <nav
            aria-label="Admin construction status pages"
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
