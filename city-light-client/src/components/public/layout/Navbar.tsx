"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Menu, X } from "lucide-react";
import MobileMenu from "@/components/public/layout/MobileMenu";

const navigation = [
  { label: "Properties", href: "#properties" },
  { label: "About us", href: "#about" },
  { label: "Projects", href: "#properties" },
  { label: "Services", href: "#services" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 24);

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-[#f8f7f2]/95 py-3 text-[#203630] shadow-[0_8px_30px_rgba(19,35,29,0.08)] backdrop-blur-md"
          : "bg-transparent py-5 text-white"
      }`}
    >
      <div className="mx-auto flex max-w-[1320px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          aria-label="City Light Group home"
          className="group flex items-center gap-2.5"
          onClick={() => setIsMenuOpen(false)}
        >
          <span
            className={`flex size-10 items-center justify-center rounded-full border transition-colors ${
              isScrolled
                ? "border-[#c9b17c]/70 text-[#3d5549]"
                : "border-white/45 text-white"
            }`}
          >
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

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 lg:flex"
        >
          {navigation.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-[13px] font-medium tracking-wide opacity-90 transition-opacity hover:opacity-65"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#contact"
            className={`hidden rounded-full px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.15em] transition-colors sm:inline-flex ${
              isScrolled
                ? "bg-[#29443a] text-white hover:bg-[#1d332b]"
                : "border border-white/60 text-white hover:bg-white hover:text-[#203630]"
            }`}
          >
            Let&apos;s talk
          </a>
          <button
            type="button"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen((open) => !open)}
            className={`flex size-11 items-center justify-center rounded-full border transition-colors lg:hidden ${
              isScrolled
                ? "border-[#203630]/15 hover:bg-[#203630]/5"
                : "border-white/45 hover:bg-white/10"
            }`}
          >
            {isMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
      <MobileMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        navigation={navigation}
      />
    </header>
  );
}
