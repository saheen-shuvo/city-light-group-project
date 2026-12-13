"use client";

type NavigationItem = {
  label: string;
  href: string;
};

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navigation: NavigationItem[];
}

export default function MobileMenu({
  isOpen,
  onClose,
  navigation,
}: MobileMenuProps) {
  return (
    <div
      id="mobile-navigation"
      aria-hidden={!isOpen}
      className={`absolute inset-x-0 top-full overflow-hidden border-t border-[#203630]/10 bg-[#f8f7f2] text-[#203630] shadow-xl transition-all duration-300 lg:hidden ${
        isOpen
          ? "visible max-h-[440px] opacity-100"
          : "invisible max-h-0 opacity-0"
      }`}
    >
      <nav
        aria-label="Mobile navigation"
        className="mx-auto flex max-w-[1320px] flex-col px-5 py-3 sm:px-8"
      >
        {navigation.map((item) => (
          <a
            key={item.label}
            href={item.href}
            tabIndex={isOpen ? 0 : -1}
            onClick={onClose}
            className="border-b border-[#203630]/10 py-4 text-sm transition-colors hover:text-[#a9844f]"
          >
            {item.label}
          </a>
        ))}
        <a
          href="#contact"
          tabIndex={isOpen ? 0 : -1}
          onClick={onClose}
          className="mt-4 inline-flex w-fit rounded-full bg-[#29443a] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-white"
        >
          Let&apos;s talk
        </a>
      </nav>
    </div>
  );
}
