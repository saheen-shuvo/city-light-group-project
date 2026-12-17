"use client";

import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site.config";
import { localizedPath } from "@/lib/i18n";
import { useLocale } from "@/lib/providers/locale-provider";

export default function FloatingContactButtons() {
  const { locale, messages } = useLocale();
  const contactActions = [
    {
      label: messages.contactActions.call,
      icon: Phone,
      href: siteConfig.contact.phone
        ? `tel:${siteConfig.contact.phone.replace(/[^\d+]/g, "")}`
        : localizedPath(locale, "/contact"),
    },
    {
      label: messages.contactActions.whatsapp,
      icon: MessageCircle,
      href: siteConfig.contact.whatsapp
        ? `https://wa.me/${siteConfig.contact.whatsapp.replace(/\D/g, "")}`
        : localizedPath(locale, "/contact"),
    },
    {
      label: messages.contactActions.reachUs,
      icon: Mail,
      href: siteConfig.contact.email
        ? `mailto:${siteConfig.contact.email}`
        : localizedPath(locale, "/contact"),
    },
  ];

  return (
    <div
      aria-label={messages.contactActions.label}
      className="fixed bottom-5 right-4 z-40 flex flex-row gap-2 sm:bottom-auto sm:right-5 sm:top-1/2 sm:-translate-y-1/2 sm:flex-col"
    >
      {contactActions.map(({ label, icon: Icon, href }) => (
        <Link
          key={label}
          href={href}
          aria-label={label}
          title={label}
          className="group relative flex size-9 items-center justify-center rounded-full border border-white/50 bg-primary text-primary-foreground shadow-[0_8px_25px_rgba(13,31,24,0.2)] transition-all duration-200 hover:scale-105 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:size-11"
        >
          <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
          <span className="pointer-events-none absolute right-[calc(100%+10px)] hidden whitespace-nowrap rounded-md bg-brand-panel px-3 py-2 text-[11px] font-medium tracking-wide text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
            {label}
          </span>
        </Link>
      ))}
    </div>
  );
}
