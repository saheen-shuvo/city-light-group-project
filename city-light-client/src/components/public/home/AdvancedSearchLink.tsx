import Link from "next/link";
import { ArrowDown, SlidersHorizontal } from "lucide-react";

export default function AdvancedSearchLink() {
  return (
    <Link
      href="#properties"
      className="inline-flex items-center gap-2 text-xs font-medium text-white/90 transition-colors hover:text-white"
    >
      <SlidersHorizontal size={14} aria-hidden="true" />
      Explore all properties
      <ArrowDown size={13} aria-hidden="true" />
    </Link>
  );
}
