"use client";

import Link from "next/link";
import { ArrowDown, SlidersHorizontal } from "lucide-react";
import { useLocale } from "@/lib/providers/locale-provider";

export default function AdvancedSearchLink() {
  const { locale, messages } = useLocale();

  return (
    <Link
      href={`/${locale}/#properties`}
      className="inline-flex items-center gap-2 text-xs font-medium text-white/90 transition-colors hover:text-white"
    >
      <SlidersHorizontal size={14} aria-hidden="true" />
      {messages.home.search.advancedSearch}
      <ArrowDown size={13} aria-hidden="true" />
    </Link>
  );
}
