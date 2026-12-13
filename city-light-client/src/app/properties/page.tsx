"use client";

import { FormEvent, useState } from "react";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import PropertyCard from "@/components/public/home/PropertyCard";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import { usePublicProperties } from "@/hooks/use-public-properties";
import type {
  PropertyStatus,
  PropertyType,
} from "@/types/property.types";

const pageSize = 9;

export default function PropertiesPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [type, setType] = useState<PropertyType | "">("");
  const [status, setStatus] = useState<PropertyStatus | "">("");

  const filters = {
    page,
    limit: pageSize,
    ...(search && { search }),
    ...(type && { type }),
    ...(status && { status }),
  };
  const { data, isPending, isError, error, refetch } =
    usePublicProperties(filters);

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
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#f8f7f2] px-5 pb-24 pt-32 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1320px]">
          <div className="mb-10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9b8054]">
              City Light Group
            </p>
            <h1 className="mt-3 font-serif text-4xl text-[#203630] sm:text-5xl">
              Properties
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#737970]">
              Explore published properties and refine the results by keyword,
              type, or status.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="mb-8 grid gap-4 rounded-[6px] bg-white p-5 shadow-[0_8px_28px_rgba(26,42,33,0.045)] sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_190px_190px_auto_auto] lg:items-end"
          >
            <label className="text-xs font-medium text-[#737970]">
              Search
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Title, description, or address"
                className="mt-2 h-11 w-full rounded border border-[#e4e3db] px-3 text-sm text-[#203630] outline-none focus:border-[#9b8054]"
              />
            </label>
            <label className="text-xs font-medium text-[#737970]">
              Type
              <select
                value={type}
                onChange={(event) => {
                  setPage(1);
                  setType(event.target.value as PropertyType | "");
                }}
                className="mt-2 h-11 w-full rounded border border-[#e4e3db] bg-white px-3 text-sm text-[#203630] outline-none focus:border-[#9b8054]"
              >
                <option value="">All types</option>
                <option value="RESIDENTIAL">Residential</option>
                <option value="COMMERCIAL">Commercial</option>
                <option value="LAND">Land</option>
              </select>
            </label>
            <label className="text-xs font-medium text-[#737970]">
              Status
              <select
                value={status}
                onChange={(event) => {
                  setPage(1);
                  setStatus(event.target.value as PropertyStatus | "");
                }}
                className="mt-2 h-11 w-full rounded border border-[#e4e3db] bg-white px-3 text-sm text-[#203630] outline-none focus:border-[#9b8054]"
              >
                <option value="">All statuses</option>
                <option value="UPCOMING">Upcoming</option>
                <option value="ONGOING">Ongoing</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </label>
            <button
              type="submit"
              className="h-11 rounded bg-[#29443a] px-5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#1b332a]"
            >
              Search
            </button>
            <button
              type="button"
              onClick={clearFilters}
              className="h-11 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#29443a] underline-offset-4 hover:underline"
            >
              Clear
            </button>
          </form>

          {data && (
            <p className="mb-5 text-xs text-[#737970]" aria-live="polite">
              {data.meta.total} {data.meta.total === 1 ? "property" : "properties"}
            </p>
          )}

          {isPending && (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: pageSize }, (_, index) => (
                <div
                  key={index}
                  aria-hidden="true"
                  className="animate-pulse overflow-hidden rounded-[6px] bg-white"
                >
                  <div className="aspect-[1.42] bg-[#e7e6df]" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-1/3 rounded bg-[#e7e6df]" />
                    <div className="h-6 w-2/3 rounded bg-[#e7e6df]" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {isError && (
            <div
              role="alert"
              className="rounded bg-white p-6 text-sm text-[#783b32]"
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
            <p className="rounded bg-white px-6 py-12 text-center text-sm text-[#737970]">
              No properties match those filters.
            </p>
          )}

          {!isPending && !isError && data && data.properties.length > 0 && (
            <>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {data.properties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
              <nav
                aria-label="Property result pages"
                className="mt-10 flex items-center justify-center gap-5"
              >
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded border border-[#d6d5cc] px-4 py-2 text-xs font-semibold text-[#29443a] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-xs text-[#737970]">
                  Page {data.meta.page} of {Math.max(data.meta.totalPages, 1)}
                </span>
                <button
                  type="button"
                  disabled={page >= data.meta.totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded border border-[#d6d5cc] px-4 py-2 text-xs font-semibold text-[#29443a] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </nav>
            </>
          )}
        </div>
      </main>
      <Footer />
      <FloatingContactButtons />
    </>
  );
}
