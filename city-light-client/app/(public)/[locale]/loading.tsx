"use client";

import LogoLoader from "@/components/public/shared/LogoLoader";
import { useLocale } from "@/lib/providers/locale-provider";

export default function LocaleLoading() {
  const { messages } = useLocale();

  return (
    <main className="page-loader flex min-h-screen items-center justify-center bg-background">
      <LogoLoader />
      <p className="sr-only" role="status">
        {messages.common.loading}
      </p>
    </main>
  );
}
