import Image from "next/image";
import logo from "@/public/images/logo/logo.png";
import "@/styles/shared/site-loader.css";

/** The company logo above a thin moving line. Decorative only. */
export default function LogoLoader() {
  return (
    <div className="logo-loader" aria-hidden="true">
      <Image
        src={logo}
        alt=""
        loading="eager"
        // Usually the largest paint of a first visit, so it must not queue
        // behind other images. The file is already small enough to skip resizing.
        fetchPriority="high"
        unoptimized
        className="theme-logo h-auto w-full"
      />
      <div className="logo-loader__line" />
    </div>
  );
}

/**
 * Covers the first page of a visit for about a second. `w-screen` ignores the
 * scrollbar, so the logo does not shift when one appears behind it.
 */
export function SiteIntro() {
  return (
    <div
      aria-hidden="true"
      className="site-intro fixed inset-y-0 left-0 z-[100] w-screen items-center justify-center bg-background"
    >
      <LogoLoader />
    </div>
  );
}
