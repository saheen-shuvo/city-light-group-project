"use client";

import { FormEvent, useState } from "react";
import { MapPin, Search } from "lucide-react";
import AdvancedSearchLink from "@/components/public/home/AdvancedSearchLink";

const fieldClassName =
  "mt-2 w-full appearance-none bg-transparent text-[15px] font-medium text-[#23372f] outline-none";

export default function HeroSearch() {
  const [status, setStatus] = useState("For sale");
  const [location, setLocation] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSearched(true);
    document
      .getElementById("properties")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="mx-auto max-w-[960px]">
      <form
        onSubmit={handleSearch}
        className="grid gap-3 rounded-[22px] bg-white p-3 text-left shadow-[0_20px_65px_rgba(10,25,19,0.2)] sm:grid-cols-[1fr_1fr_auto] sm:items-center sm:gap-0 sm:rounded-full sm:p-2"
      >
        <label className="flex min-h-[64px] flex-col justify-center border-b border-[#e7e5df] px-4 sm:border-b-0 sm:border-r sm:px-7">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8b8c81]">
            I&apos;m looking to
          </span>
          <select
            aria-label="Property status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setHasSearched(false);
            }}
            className={fieldClassName}
          >
            <option>For sale</option>
            <option>For rent</option>
          </select>
        </label>

        <label className="flex min-h-[64px] flex-col justify-center px-4 sm:px-7">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8b8c81]">
            Preferred location
          </span>
          <span className="relative flex items-center">
            <MapPin
              aria-hidden="true"
              size={16}
              className="absolute left-0 text-[#9b8054]"
            />
            <select
              aria-label="Property location"
              value={location}
              onChange={(event) => {
                setLocation(event.target.value);
                setHasSearched(false);
              }}
              className={`${fieldClassName} pl-6`}
            >
              <option value="">All locations</option>
              <option value="Gulshan">Gulshan</option>
              <option value="Banani">Banani</option>
              <option value="Dhanmondi">Dhanmondi</option>
              <option value="Uttara">Uttara</option>
            </select>
          </span>
        </label>

        <button
          type="submit"
          className="flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-[#29443a] px-8 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#1b332a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29443a] sm:mr-1 sm:min-w-[172px]"
        >
          <Search size={16} aria-hidden="true" />
          Search homes
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2 text-white">
        <AdvancedSearchLink />
        <p
          aria-live="polite"
          className="sr-only text-xs text-white/85 sm:not-sr-only sm:block"
        >
          {hasSearched
            ? `Showing ${status.toLowerCase()} homes${location ? ` in ${location}` : ""}.`
            : "A good place to start."}
        </p>
      </div>
    </div>
  );
}
