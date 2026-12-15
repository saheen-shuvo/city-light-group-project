"use client";

import { FormEvent, useState } from "react";
import { MapPin, Search } from "lucide-react";
import AdvancedSearchLink from "@/components/public/home/AdvancedSearchLink";
import type { Messages } from "@/lib/i18n";

const fieldClassName =
  "mt-2 w-full appearance-none bg-transparent text-[15px] font-medium text-foreground outline-none";

export default function HeroSearch({
  messages,
}: {
  messages: Messages["home"]["search"];
}) {
  const [status, setStatus] = useState<"sale" | "rent">("sale");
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
    <div className="mx-auto max-w-240">
      <form
        onSubmit={handleSearch}
        className="grid gap-3 rounded-[22px] bg-card p-3 text-left shadow-[0_20px_65px_rgba(10,25,19,0.2)] sm:grid-cols-[1fr_1fr_auto] sm:items-center sm:gap-0 sm:rounded-full sm:p-2"
      >
        <label className="flex min-h-[64px] flex-col justify-center border-b border-border px-4 sm:border-b-0 sm:border-r sm:px-7">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {messages.lookingTo}
          </span>
          <select
            aria-label={messages.lookingTo}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value === "rent" ? "rent" : "sale");
              setHasSearched(false);
            }}
            className={fieldClassName}
          >
            <option value="sale">{messages.forSale}</option>
            <option value="rent">{messages.forRent}</option>
          </select>
        </label>

        <label className="flex min-h-16 flex-col justify-center px-4 sm:px-7">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {messages.preferredLocation}
          </span>
          <span className="relative flex items-center">
            <MapPin
              aria-hidden="true"
              size={16}
              className="absolute left-0 text-gold"
            />
            <select
              aria-label={messages.preferredLocation}
              value={location}
              onChange={(event) => {
                setLocation(event.target.value);
                setHasSearched(false);
              }}
              className={`${fieldClassName} pl-6`}
            >
              <option value="">{messages.allLocations}</option>
              <option value="Gulshan">{messages.gulshan}</option>
              <option value="Banani">{messages.banani}</option>
              <option value="Dhanmondi">{messages.dhanmondi}</option>
              <option value="Uttara">{messages.uttara}</option>
            </select>
          </span>
        </label>

        <button
          type="submit"
          className="flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-primary px-8 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:mr-1 sm:min-w-[172px]"
        >
          <Search size={16} aria-hidden="true" />
          {messages.searchHomes}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2 text-white">
        <AdvancedSearchLink />
        <p
          aria-live="polite"
          className="sr-only text-xs text-white/85 sm:not-sr-only sm:block"
        >
          {hasSearched
            ? messages.showing
                .replace("{status}", status === "sale" ? messages.forSale : messages.forRent)
                .replace(
                  "{location}",
                  location
                    ? messages.locationSuffix.replace("{location}", location)
                    : "",
                )
            : messages.goodPlaceToStart}
        </p>
      </div>
    </div>
  );
}
