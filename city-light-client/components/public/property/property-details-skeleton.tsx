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
      <Skeleton className="mt-5 aspect-[4/3] w-full rounded-[6px] sm:aspect-[16/10] lg:aspect-[2.15/1]" />
      <div className="mt-3 flex gap-2">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton
            key={index}
            className="h-16 w-24 shrink-0 rounded-[6px] sm:h-20 sm:w-28"
          />
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-14 w-4/5" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-28 w-full" />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-96 w-full rounded-[6px]" />
          <Skeleton className="h-80 w-full rounded-[6px]" />
        </div>
      </div>
    </div>
  );
}
