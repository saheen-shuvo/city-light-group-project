"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, MapPin, Search } from "lucide-react";
import type { Messages } from "@/lib/i18n";
import type {
  PropertyLocation,
  PropertyStatus,
} from "@/lib/types/property.types";
import { useLocale } from "@/lib/providers/locale-provider";

const fieldClassName =
  "w-auto appearance-none bg-transparent py-1 pr-6 text-[15px] font-medium text-foreground outline-none [&>option]:py-1.5 [&>option]:pl-2 [&>option]:pr-2";

const fieldWrapperClassName =
  "flex min-h-[64px] flex-col justify-center rounded-lg border border-border/70 px-4 sm:min-h-16 sm:rounded-none sm:border-0 sm:px-5";

const chevronClassName =
  "pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground";

export default function HeroSearch({
  messages,
  locations,
}: {
  messages: Messages["home"]["search"];
  locations: PropertyLocation[];
}) {
  const router = useRouter();
  const { locale } = useLocale();
  const [status, setStatus] = useState<PropertyStatus | "">("");
  const [locationSlug, setLocationSlug] = useState("");

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams();
    if (status) {
      params.set("status", status);
    }
    if (locationSlug) {
      params.set("locationSlug", locationSlug);
    }

    const query = params.toString();
    router.push(`/${locale}/properties${query ? `?${query}` : ""}`);
  }

  return (
    <div className="mx-auto max-w-[760px]">
      <form
        onSubmit={handleSearch}
        className="grid gap-3 rounded-xl bg-card p-3 text-left shadow-[0_20px_65px_rgba(10,25,19,0.2)] sm:grid-cols-[1fr_1fr_auto] sm:items-center sm:gap-0 sm:p-2"
      >
        <label
          className={`${fieldWrapperClassName} sm:border-r sm:border-border`}
        >
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {messages.status}
          </span>
          <span className="relative mt-2 w-fit">
            <select
              aria-label={messages.status}
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as PropertyStatus | "")
              }
              className={`${fieldClassName} pl-1`}
            >
              <option value="">{messages.allStatuses}</option>
              <option value="UPCOMING">{messages.upcoming}</option>
              <option value="ONGOING">{messages.ongoing}</option>
              <option value="COMPLETED">{messages.completed}</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              size={16}
              className={chevronClassName}
            />
          </span>
        </label>

        <label className={fieldWrapperClassName}>
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {messages.preferredLocation}
          </span>
          <span className="relative mt-2 w-fit">
            <MapPin
              aria-hidden="true"
              size={16}
              className="absolute left-0 top-1/2 -translate-y-1/2 text-gold"
            />
            <select
              aria-label={messages.preferredLocation}
              value={locationSlug}
              onChange={(event) => setLocationSlug(event.target.value)}
              className={`${fieldClassName} pl-6`}
            >
              <option value="">{messages.allLocations}</option>
              {locations.map((location) => (
                <option key={location.id} value={location.slug}>
                  {location.name}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              size={16}
              className={chevronClassName}
            />
          </span>
        </label>

        <button
          type="submit"
          className="flex min-h-[56px] items-center justify-center gap-2 rounded-lg bg-primary px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:mr-1 sm:min-w-[150px]"
        >
          <Search size={16} aria-hidden="true" />
          {messages.searchHomes}
        </button>
      </form>

      {/* <p className="mt-3 px-2 text-center text-xs text-white/85 sm:text-left">
        {messages.goodPlaceToStart}
      </p> */}
    </div>
  );
}
