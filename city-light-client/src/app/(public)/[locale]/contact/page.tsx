import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import { siteConfig } from "@/config/site.config";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";

type ContactPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: ContactPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);

  return localizedMetadata({
    locale,
    pathname: "/contact",
    title: `${messages.metadata.contactTitle} | City Light Group`,
    description: messages.metadata.contactDescription,
  });
}

export default async function ContactPage({ params }: ContactPageProps) {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);

  return (
    <>
      <Navbar />
      <main className="flex min-h-[70vh] items-center bg-background px-5 pb-20 pt-32 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-[900px] rounded-lg border border-border bg-card p-7 sm:p-12">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
            {messages.contactPage.eyebrow}
          </p>
          <h1 className="mt-3 max-w-2xl font-serif text-4xl text-foreground sm:text-5xl">
            {messages.contactPage.title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
            {messages.contactPage.description}
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-primary">
                {messages.contactPage.email}
              </h2>
              {siteConfig.contact.email ? (
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="mt-2 inline-block text-sm text-foreground underline underline-offset-4"
                >
                  {siteConfig.contact.email}
                </a>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  {messages.contactPage.emailOnRequest}
                </p>
              )}
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-primary">
                {messages.contactPage.phone}
              </h2>
              {siteConfig.contact.phone ? (
                <a
                  href={`tel:${siteConfig.contact.phone.replace(/[^\d+]/g, "")}`}
                  className="mt-2 inline-block text-sm text-foreground underline underline-offset-4"
                >
                  {siteConfig.contact.phone}
                </a>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  {messages.contactPage.phoneOnRequest}
                </p>
              )}
            </div>
          </div>
          <Link
            href={`/${locale}/properties`}
            className="mt-9 inline-flex rounded-full bg-primary px-6 py-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            {messages.contactPage.browseProperties}
          </Link>
        </div>
      </main>
      <Footer
        locale={locale}
        messages={messages.footer}
        homeLabel={messages.navigation.homeLabel}
      />
      <FloatingContactButtons />
    </>
  );
}
