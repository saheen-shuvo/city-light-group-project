import Image from "next/image";
import HeroSearch from "@/components/public/home/HeroSearch";

export default function HeroSection() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex min-h-[780px] h-[100svh] max-h-[1080px] items-center justify-center overflow-hidden bg-[#283b32] text-white"
    >
      <Image
        src="/images/hero-residence.jpg"
        alt="Contemporary residence framed by clean architectural lines"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,28,25,0.43)_0%,rgba(15,28,25,0.20)_42%,rgba(15,28,25,0.55)_100%)]" />
      <div className="absolute inset-0 bg-[#15251f]/15" />

      <div className="relative z-10 mx-auto w-full max-w-[1080px] px-5 pb-52 pt-28 text-center sm:px-8 sm:pb-56">
        <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.34em] text-white/85 sm:text-xs">
          A better place to begin
        </p>
        <h1
          id="hero-title"
          className="mx-auto max-w-[900px] font-serif text-[clamp(3rem,8vw,6.8rem)] leading-[0.99] tracking-[-0.045em] text-white"
        >
          Find your place
          <br />
          in the <span className="italic text-[#e2d2ad]">light.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-[470px] text-sm leading-7 text-white/85 sm:text-base">
          Considered spaces. Thoughtful guidance. A more personal way to find
          where life happens.
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-8 z-20 px-5 sm:bottom-10 sm:px-8">
        <HeroSearch />
      </div>

      <div className="absolute bottom-12 left-12 hidden items-center gap-3 text-[10px] uppercase tracking-[0.24em] text-white/75 xl:flex">
        <span className="h-px w-9 bg-white/70" />
        Homes, thoughtfully found
      </div>
      <div className="absolute bottom-12 right-12 hidden text-[10px] uppercase tracking-[0.24em] text-white/75 xl:block">
        Scroll to discover
      </div>
    </section>
  );
}
