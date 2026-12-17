"use client";

import { usePathname, useSearchParams } from "next/navigation";
import type { MouseEvent } from "react";
import { equivalentLocalePath, type Locale } from "@/lib/i18n";
import { useLocale } from "@/lib/providers/locale-provider";

export default function LanguageSwitcher() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { locale, messages } = useLocale();

  function getLanguageHref(nextLocale: Locale) {
    const path = equivalentLocalePath(pathname, nextLocale);
    const query = searchParams.toString();
    return query ? `${path}?${query}` : path;
  }

  function preserveHash(event: MouseEvent<HTMLAnchorElement>) {
    if (window.location.hash) {
      event.currentTarget.href += window.location.hash;
    }
  }

  return (
    <nav
      aria-label={messages.navigation.language}
      className="inline-flex items-center gap-1 text-xs font-medium"
    >
      <a
        href={getLanguageHref("en")}
        aria-current={locale === "en" ? "page" : undefined}
        aria-label={`${messages.languageSwitcher.switchTo} ${messages.languageSwitcher.english}`}
        onClick={preserveHash}
        className={`inline-block rounded px-1.5 py-1 underline-offset-4 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
          locale === "en" ? "font-bold text-gold" : "text-current opacity-75"
        }`}
      >
        {messages.languageSwitcher.english}
      </a>
      <span aria-hidden="true" className="opacity-50">
        |
      </span>
      <a
        href={getLanguageHref("bn")}
        lang="bn"
        aria-current={locale === "bn" ? "page" : undefined}
        aria-label={`${messages.languageSwitcher.switchTo} ${messages.languageSwitcher.bangla}`}
        onClick={preserveHash}
        className={`inline-block rounded px-1.5 py-1 underline-offset-4 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
          locale === "bn" ? "font-bold text-gold" : "text-current opacity-75"
        }`}
      >
        {messages.languageSwitcher.bangla}
      </a>
    </nav>
  );
}
