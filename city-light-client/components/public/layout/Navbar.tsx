
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import MobileMenu from "@/components/public/layout/MobileMenu";
import LanguageSwitcher from "@/components/public/layout/LanguageSwitcher";
import ThemeToggle from "@/components/public/layout/ThemeToggle";
import { localizedPath } from "@/lib/i18n";
import { useLocale } from "@/lib/providers/locale-provider";
import logo from "../../../public/images/logo/logo.png";

export default function Navbar() {
  const pathname = usePathname();
  const { locale, messages } = useLocale();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Only homepage starts with a transparent navbar
  const isHomePage = pathname === `/${locale}`;
  const navigation = [
    {
      label: messages.navigation.home,
      href: localizedPath(locale, "/"),
    },
    {
      label: messages.navigation.about,
      href: localizedPath(locale, "/about"),
    },
    {
      label: messages.navigation.properties,
      href: localizedPath(locale, "/properties"),
    },
    {
      label: messages.navigation.constructionStatus,
      href: localizedPath(locale, "/construction-status"),
    },
    {
      label: messages.navigation.landAcquisition,
      href: localizedPath(locale, "/land-acquisition"),
    },
    {
      label: messages.navigation.testimonials,
      href: localizedPath(locale, "/testimonials"),
    },
    {
      label: messages.navigation.nrb,
      href: localizedPath(locale, "/nrb"),
    },
    {
      label: messages.navigation.careers,
      href: localizedPath(locale, "/careers"),
    },
    {
      label: messages.navigation.contact,
      href: localizedPath(locale, "/contact"),
    },
  ];
  const navigationWithActiveState = navigation.map((item) => ({
    ...item,
    isActive:
      pathname === item.href ||
      (item.href.endsWith("/construction-status") &&
        pathname.startsWith(`${item.href}/`)),
  }));

  // Solid navbar on every other page
  const isSolid = !isHomePage || isScrolled;

  useEffect(() => {
    const updateScrollState = () => {
      setIsScrolled(window.scrollY > 24);
    };

    updateScrollState();

    window.addEventListener("scroll", updateScrollState, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", updateScrollState);
    };
  }, [pathname]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          isSolid
            ? "border-b border-border/60 bg-background/95 py-3 text-foreground shadow-lg backdrop-blur-md"
            : "bg-transparent py-5 text-primary-foreground"
        }`}
      >
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link
            href={`/${locale}`}
            aria-label={messages.navigation.homeLabel}
            className="group flex items-center gap-2.5"
          >
            <Image
              src={logo}
              alt=""
              priority
              className="theme-logo h-12 w-auto"
            />
          </Link>

          <div className="flex items-center gap-6 sm:gap-8">
            <Link
              href={localizedPath(locale, "/properties")}
              className="hidden text-[15px] font-medium tracking-wide opacity-90 transition-opacity hover:opacity-65 sm:inline"
            >
              {messages.navigation.properties}
            </Link>

            <ThemeToggle isSolid={isSolid} />
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>

            <button
              type="button"
              aria-label={messages.navigation.openMenu}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setIsMenuOpen(true)}
              className="group flex size-11 items-center justify-center transition-transform duration-300 active:scale-90"
            >
              <span
                aria-hidden="true"
                className="flex w-7 flex-col items-end gap-[7px]"
              >
                <span className="h-0.5 w-7 rounded-full bg-current transition-all duration-200 ease-out group-hover:w-4 group-focus-visible:w-4" />
                <span className="h-0.5 w-4 rounded-full bg-current transition-all duration-200 ease-out group-hover:w-7 group-focus-visible:w-7" />
                <span className="h-0.5 w-5 rounded-full bg-current transition-all duration-200 ease-out group-hover:w-7 group-focus-visible:w-7" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        navigation={navigationWithActiveState}
        languageSwitcher={<LanguageSwitcher />}
      />
    </>
  );
}
