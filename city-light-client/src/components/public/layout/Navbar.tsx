
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2 } from "lucide-react";
import MobileMenu from "@/components/public/layout/MobileMenu";

const navigation = [
  { label: "Home", href: "/" },
  { label: "About us", href: "/#about" },
  { label: "Properties", href: "/properties" },
  { label: "Services", href: "/#services" },
  { label: "Contact us", href: "/#contact" },
];

export default function Navbar() {
  const pathname = usePathname();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Only homepage starts with a transparent navbar
  const isHomePage = pathname === "/";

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
            ? "bg-[#f8f7f2]/95 py-3 text-[#203630] shadow-[0_8px_30px_rgba(19,35,29,0.08)] backdrop-blur-md"
            : "bg-transparent py-5 text-white"
        }`}
      >
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link
            href="/"
            aria-label="City Light Group home"
            className="group flex items-center gap-2.5"
          >
            <span
              className={`flex size-10 items-center justify-center rounded-full border transition-colors ${
                isSolid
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
                Properties Ltd.
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-6 sm:gap-8">
            <Link
              href="/properties"
              className="hidden text-[15px] font-medium tracking-wide opacity-90 transition-opacity hover:opacity-65 sm:inline"
            >
              Properties
            </Link>

            <button
              type="button"
              aria-label="Open menu"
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
        navigation={navigation}
      />
    </>
  );
}
