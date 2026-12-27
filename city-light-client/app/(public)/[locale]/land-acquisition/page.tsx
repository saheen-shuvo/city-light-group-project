import type { Metadata } from "next";
import { Check } from "lucide-react";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import LandAcquisitionInquiryForm from "@/components/public/land-acquisition/LandAcquisitionInquiryForm";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";

type LandAcquisitionPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: LandAcquisitionPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);

  return localizedMetadata({
    locale,
    pathname: "/land-acquisition",
    title: `${messages.metadata.landAcquisitionTitle} | City Light Group`,
    description: messages.metadata.landAcquisitionDescription,
  });
}

export default async function LandAcquisitionPage({
  params,
}: LandAcquisitionPageProps) {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);
  const text = messages.landAcquisitionPage;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background">
        <section
          aria-label={text.eyebrow}
          className="bg-background px-5 pt-32 sm:px-8 sm:pt-40 lg:px-12"
        >
          <div className="mx-auto max-w-[1180px] border-b border-border pb-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">
              {text.eyebrow}
            </p>
          </div>
        </section>

        <section
          aria-labelledby="land-benefits-title"
          className="px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
        >
          <div className="mx-auto max-w-[1180px]">
            <h2
              id="land-benefits-title"
              className="font-serif text-[clamp(2.3rem,4.4vw,4rem)] leading-[1.08] tracking-[-0.035em] text-foreground"
            >
              {text.benefits.heading}
            </h2>
            <ul className="mt-6 grid gap-x-10 gap-y-3 sm:grid-cols-2">
              {text.benefits.items.map((item) => (
                <li
                  key={item.title}
                  className="flex items-start gap-3 text-sm leading-6 text-foreground sm:text-[15px]"
                >
                  <Check
                    size={18}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-gold"
                  />
                  {item.title}
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-[860px] text-sm leading-7 text-muted-foreground">
              {text.quality.content}
            </p>
          </div>
        </section>

        <section
          id="joint-venture-inquiry"
          aria-labelledby="joint-venture-title"
          className="scroll-mt-24 border-t border-border px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
        >
          <div className="mx-auto max-w-[1180px]">
            <div className="max-w-[720px]">
              <h2
                id="joint-venture-title"
                className="font-serif text-[clamp(2.3rem,4.4vw,4rem)] leading-[1.08] tracking-[-0.035em] text-foreground"
              >
                {text.form.heading}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {text.form.subtitle}
              </p>
            </div>
            <LandAcquisitionInquiryForm />
          </div>
        </section>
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
