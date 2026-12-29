import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { notFound } from "next/navigation";
import { SiteIntro } from "@/components/public/shared/LogoLoader";
import VisitorTracker from "@/components/public/shared/VisitorTracker";
import { RootProviders } from "@/lib/providers/root-providers";
import { dmSans, geistMono, hindSiliguri, tiroBangla } from "@/lib/fonts";
import { isLocale } from "@/lib/i18n";
import { introBootstrapScript } from "@/lib/intro";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";
import { themeBootstrapScript } from "@/lib/theme";
import "../../globals.css";

type LocaleLayoutProps = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: LocaleLayoutProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) {
    return {};
  }

  const messages = await getMessages(localeParam);
  return localizedMetadata({
    locale: localeParam,
    pathname: "/",
    title: messages.metadata.siteTitle,
    description: messages.metadata.siteDescription,
  });
}

export default async function LocaleRootLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) {
    notFound();
  }

  const messages = await getMessages(localeParam);

  return (
    <html
      lang={localeParam}
      className={`${dmSans.variable} ${geistMono.variable} ${
        localeParam === "bn"
          ? `${tiroBangla.variable} ${hindSiliguri.variable}`
          : ""
      } h-full antialiased`}
      // Tells Next.js to disable the global `scroll-behavior: smooth` during route
      // transitions, so opening /properties lands at the top instead of slowly
      // smooth-scrolling up from the previous page's offset.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <Script
          id="city-light-theme-bootstrap"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeBootstrapScript }}
        />
        <Script
          id="city-light-intro-bootstrap"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: introBootstrapScript }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <SiteIntro />
        <RootProviders locale={localeParam} messages={messages}>
          <VisitorTracker />
          {children}
        </RootProviders>
      </body>
    </html>
  );
}
