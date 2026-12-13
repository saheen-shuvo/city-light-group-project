import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import SectionHeading from "@/components/public/shared/SectionHeading";

const commitments = [
  "Guidance shaped around your priorities",
  "A thoughtful eye for lasting value",
  "Clear communication, from first visit onward",
];

export default function AboutSection() {
  return (
    <section
      id="about"
      className="scroll-mt-20 bg-white px-5 py-24 sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <div className="relative mx-auto w-full max-w-[570px]">
          <div className="relative aspect-[0.98] overflow-hidden rounded-[4px]">
            <Image
              src="/images/about-residence.jpg"
              alt="A calm, light-filled contemporary living room"
              fill
              sizes="(max-width: 1024px) 90vw, 48vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-5 right-4 rounded-[4px] bg-[#29443a] px-5 py-4 text-white shadow-lg sm:-right-7 sm:px-7 sm:py-5">
            <p className="font-serif text-[25px] leading-none">A place</p>
            <p className="mt-2 text-[9px] uppercase tracking-[0.2em] text-white/75">
              to feel at home
            </p>
          </div>
        </div>
        <div className="pt-3 lg:pt-0">
          <SectionHeading
            eyebrow="A more personal approach"
            title="A home is more than an address."
            description="At City Light Group, we believe finding the right property should feel as considered as the place itself. We bring a thoughtful, people-first approach to every conversation."
          />
          <ul className="mt-7 space-y-3">
            {commitments.map((commitment) => (
              <li
                key={commitment}
                className="flex items-start gap-3 text-sm text-[#5f6b61]"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#e9eee8] text-[#29443a]">
                  <Check size={12} strokeWidth={2.2} aria-hidden="true" />
                </span>
                {commitment}
              </li>
            ))}
          </ul>
          <Link
            href="#contact"
            className="group mt-8 inline-flex items-center gap-3 rounded-full border border-[#29443a]/25 px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#29443a] transition-colors hover:border-[#29443a] hover:bg-[#29443a] hover:text-white"
          >
            Get to know us
            <ArrowRight
              size={14}
              className="transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
