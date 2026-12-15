import Link from "next/link";
import { ArrowUpRight, Building2, Globe, UsersRound } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import { localizedPath, type Locale, type Messages } from "@/lib/i18n";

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
    { label: messages.about, href: localizedPath(locale, "/#about") },
    { label: messages.services, href: localizedPath(locale, "/#services") },
    { label: messages.contact, href: localizedPath(locale, "/contact") },
    { label: messages.adminLogin, href: "/admin-login" },
  ];
  const socialLinks = [
    {
      label: "Instagram",
      icon: Globe,
      href: siteConfig.social.instagram || localizedPath(locale, "/contact"),
    },
    {
      label: "LinkedIn",
      icon: UsersRound,
      href: siteConfig.social.linkedin || localizedPath(locale, "/contact"),
    },
  ];

  return (
    <footer
      id="contact"
      className="scroll-mt-20 bg-[#172a24] px-5 pb-6 pt-16 text-white sm:px-8 sm:pt-20 lg:px-12"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="grid gap-12 border-b border-white/15 pb-12 md:grid-cols-[1.3fr_0.7fr_0.9fr] md:gap-10">
          <div className="max-w-[350px]">
            <Link
              href={`/${locale}`}
              className="inline-flex items-center gap-2.5"
              aria-label={homeLabel}
            >
              <span className="flex size-10 items-center justify-center rounded-full border border-gold-soft/70 text-gold-soft">
                <Building2 size={20} strokeWidth={1.5} />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-serif text-[19px] tracking-wide">
                  City Light
                </span>
                <span className="mt-1 text-[9px] font-medium tracking-[0.32em]">
                  GROUP
                </span>
              </span>
            </Link>
            <p className="mt-5 text-sm leading-6 text-white/60">
              {messages.description}
            </p>
            <div className="mt-5 flex gap-2">
              {socialLinks.map(({ label, icon: Icon, href }) => (
                <Link
                  key={label}
                  href={href}
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-gold-soft hover:text-gold-soft"
                >
                  <Icon size={16} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-soft">
              {messages.explore}
            </h2>
            <ul className="mt-5 space-y-3">
              {footerNavigation.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-white/65 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-soft">
              {messages.getInTouch}
            </h2>
            <div className="mt-5 space-y-3 text-sm text-white/65">
              <p>
                {siteConfig.contact.email ? (
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="transition-colors hover:text-white"
                  >
                    {siteConfig.contact.email}
                  </a>
                ) : (
                  messages.emailOnRequest
                )}
              </p>
              <p>
                {siteConfig.contact.phone
                  ? siteConfig.contact.phone
                  : messages.phoneOnRequest}
              </p>
              <Link
                href={localizedPath(locale, "/contact")}
                className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-soft transition-colors hover:text-white"
              >
                {messages.reachOut}
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 pt-5 text-[10px] text-white/45 sm:flex-row sm:items-center">
          <p>
            {messages.copyright.replace("{year}", String(new Date().getFullYear()))}
          </p>
          <p>{messages.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
