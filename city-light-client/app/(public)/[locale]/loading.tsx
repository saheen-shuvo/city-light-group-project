"use client";

import { useLocale } from "@/lib/providers/locale-provider";

export default function LocaleLoading() {
  const { messages } = useLocale();

  return (
    <main className="flex min-h-screen items-center justify-center">
      <p className="text-sm text-muted-foreground" role="status">
        {messages.common.loading}
      </p>
    </main>
  );
}
