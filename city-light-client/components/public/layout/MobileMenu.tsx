"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ChevronRight, X } from "lucide-react";
import { useLocale } from "@/lib/providers/locale-provider";
import type { ReactNode } from "react";

type NavigationItem = {
  label: string;
  href: string;
  isActive: boolean;
};

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navigation: NavigationItem[];
  languageSwitcher: ReactNode;
}

// Starts fast, then slows into place
const EASE = "ease-[cubic-bezier(0.16,1,0.3,1)]";

export default function MobileMenu({
  isOpen,
  onClose,
  navigation,
  languageSwitcher,
}: MobileMenuProps) {
  const { messages } = useLocale();
  // Close on Escape + lock page scroll while open
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  // Staggered rise for the heading and links
  const reveal = `transition-[transform,opacity] motion-reduce:transition-none ${EASE} ${
    isOpen
      ? "translate-x-0 opacity-100 duration-[900ms]"
      : "translate-x-16 opacity-0 duration-300"
  }`;
  const delay = (step: number) => ({
    transitionDelay: isOpen ? `${250 + step * 70}ms` : "0ms",
  });

  return (
    <>
      {/* Dark overlay */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-[60] bg-black/65 backdrop-blur-sm transition-opacity duration-500 ease-out ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Side drawer */}
      <aside
        id="mobile-navigation"
        aria-label={messages.navigation.siteMenu}
        aria-hidden={!isOpen}
        inert={!isOpen}
        style={{
          backgroundColor: "var(--brand-panel)",
          backgroundImage:
            "repeating-linear-gradient(60deg, rgba(255,255,255,0.035) 0 1px, transparent 1px 18px), repeating-linear-gradient(-60deg, rgba(255,255,255,0.035) 0 1px, transparent 1px 18px)",
        }}
        className={`fixed right-0 top-0 z-[70] flex h-full w-[min(420px,100vw)] flex-col overflow-y-auto overflow-x-hidden [scrollbar-width:none] text-white shadow-2xl transition-transform motion-reduce:transition-none ${EASE} ${
          isOpen
            ? "translate-x-0 duration-[900ms]"
            : "translate-x-full duration-500"
        }`}
      >
        {/* Close button: z-10 keeps it above the menu heading beside it */}
        <button
          type="button"
          aria-label={messages.navigation.closeMenu}
          onClick={onClose}
          className={`absolute right-6 top-6 z-10 flex size-12 items-center justify-center rounded-full border-2 border-white text-white transition-all hover:bg-card hover:text-foreground motion-reduce:transition-none ${EASE} ${
            isOpen
              ? "rotate-0 scale-100 delay-300 duration-700"
              : "-rotate-180 scale-50 duration-300"
          }`}
        >
          <X size={22} strokeWidth={2.4} />
        </button>

        {/* Fills the drawer, with the links as one evenly spaced, centred group. */}
        <nav
          aria-label={messages.navigation.mobileNavigation}
          className="flex flex-1 flex-col px-8 py-6 sm:px-10"
        >
          <h2 style={delay(0)} className={`mb-2 text-[28px] font-semibold leading-[3rem] ${reveal}`}>
            {messages.navigation.menu}
          </h2>
          <ul className="flex flex-1 flex-col justify-center">
            {navigation.map((item, index) => (
              <li
                key={item.label}
                style={delay(index + 1)}
                className={`flex max-h-[calc(1.5rem+4dvh)] flex-1 ${reveal}`}
              >
                <Link
                  href={item.href}
                  onClick={onClose}
                  aria-current={item.isActive ? "page" : undefined}
                  className={`group flex flex-1 items-center gap-3 py-1 text-[17px] transition-colors hover:text-gold-soft ${
                    item.isActive ? "text-gold-soft" : "text-white/85"
                  }`}
                >
                  <ChevronRight
                    size={16}
                    strokeWidth={2.4}
                    className="transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div style={delay(navigation.length + 1)} className={`mt-2 ${reveal}`}>
            {languageSwitcher}
          </div>
        </nav>
      </aside>
    </>
  );
}