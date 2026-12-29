"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/lib/providers/locale-provider";

export function PropertyDetailsSkeleton() {
  const { messages } = useLocale();

  return (
    <div>
      <p role="status" className="sr-only">
        {messages.property.loading}
      </p>

      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-5 aspect-[4/3] w-full rounded-xl sm:aspect-[16/10] lg:aspect-[2.4/1]" />
      <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-4 sm:gap-6">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton
            key={index}
            className={`aspect-[2/1] rounded-xl ${index > 1 ? "hidden sm:block" : ""}`}
          />
        ))}
      </div>

      <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[minmax(0,17fr)_minmax(0,12fr)]">
        <div className="space-y-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-14 w-4/5" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-28 w-full" />
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    </div>
  );
}
