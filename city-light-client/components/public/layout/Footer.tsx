import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Globe,
  Mail,
  Phone,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { siteConfig } from "@/lib/site.config";
import { localizedPath, type Locale, type Messages } from "@/lib/i18n";
import FaqSection from "@/components/public/faq/FaqSection";
import logo from "../../../public/images/logo/logo.png";

export default function Footer({
  locale,
  messages,
  homeLabel,
}: {
  locale: Locale;
  messages: Messages["footer"];
  homeLabel: Messages["navigation"]["homeLabel"];
}) {
  const footerNavigation = [
    { label: messages.properties, href: localizedPath(locale, "/properties") },
    { label: messages.about, href: localizedPath(locale, "/about") },
    { label: messages.services, href: localizedPath(locale, "/about") },
    { label: messages.contact, href: localizedPath(locale, "/contact") },
    { label: messages.adminLogin, href: "/admin-login" },
  ];

  const socialLinks: { label: string; icon: LucideIcon; href: string }[] = [
    { label: "Instagram", icon: Globe, href: siteConfig.social.instagram },
    { label: "LinkedIn", icon: UsersRound, href: siteConfig.social.linkedin },
  ].filter((link) => link.href);

  return (
    <>
      <FaqSection />
      <footer
        id="contact"
        className="scroll-mt-20 border-t border-border bg-secondary px-5 pb-7 pt-14 text-foreground sm:px-8 sm:pt-16 lg:px-12"
      >
      <div className="mx-auto max-w-[1320px]">
        <div className="grid gap-10 md:grid-cols-[1.4fr_0.7fr_1fr] md:gap-12">
          <div className="max-w-[340px]">
            <Link
              href={`/${locale}`}
              aria-label={homeLabel}
              className="inline-flex transition-opacity hover:opacity-80"
            >
              <Image src={logo} alt="" className="theme-logo h-10 w-auto" />
            </Link>

            <p className="mt-5 text-sm leading-6 text-muted-foreground">
              {messages.description}
            </p>

            {socialLinks.length > 0 ? (
              <div className="mt-5 flex gap-2">
                {socialLinks.map(({ label, icon: Icon, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="flex size-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-gold hover:text-gold"
                  >
                    <Icon size={14} aria-hidden="true" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <nav aria-label={messages.explore}>
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
              {messages.explore}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {footerNavigation.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
              {messages.getInTouch}
            </h2>
            <div className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              {siteConfig.contact.email ? (
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="flex items-center gap-2 transition-colors hover:text-foreground"
                >
                  <Mail size={14} aria-hidden="true" className="text-gold" />
                  <span className="truncate">{siteConfig.contact.email}</span>
                </a>
              ) : (
                <p>{messages.emailOnRequest}</p>
              )}

              {siteConfig.contact.phone ? (
                <a
                  href={`tel:${siteConfig.contact.phone}`}
                  className="flex items-center gap-2 transition-colors hover:text-foreground"
                >
                  <Phone size={14} aria-hidden="true" className="text-gold" />
                  {siteConfig.contact.phone}
                </a>
              ) : (
                <p>{messages.phoneOnRequest}</p>
              )}

              <Link
                href={localizedPath(locale, "/contact")}
                className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold transition-colors hover:text-foreground"
              >
                {messages.reachOut}
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-2 border-t border-border pt-5 text-[10px] text-muted-foreground/70 sm:flex-row sm:items-center">
          <p>
            {messages.copyright.replace("{year}", String(new Date().getFullYear()))}
          </p>
          <p>{messages.tagline}</p>
        </div>
      </div>
      </footer>
    </>
  );
}
