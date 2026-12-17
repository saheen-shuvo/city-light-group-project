"use client";

import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { AppProvider } from "@/lib/providers/app-provider";
import { LocaleProvider } from "@/lib/providers/locale-provider";
import { ThemeProvider } from "@/lib/providers/theme-provider";
import type { Locale, Messages } from "@/lib/i18n";

export function RootProviders({
  children,
  locale,
  messages,
}: {
  children: ReactNode;
  locale?: Locale;
  messages?: Messages;
}) {
  const content =
    locale && messages ? (
      <LocaleProvider locale={locale} messages={messages}>
        {children}
      </LocaleProvider>
    ) : (
      children
    );

  return (
    <ThemeProvider>
      <AppProvider>{content}</AppProvider>
      <Toaster richColors position="top-right" />
    </ThemeProvider>
  );
}
