"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

interface PropertyImageProps {
  src?: string | null;
  alt: string;
  /** The width the image is laid out at, so the browser picks a matching file. */
  sizes: string;
  imageClassName: string;
  fallbackClassName: string;
  /** Only for the image likely to be the page's largest contentful paint. */
  priority?: boolean;
  eager?: boolean;
  /** Must be listed in `images.qualities` in `next.config.ts`. */
  quality?: 75 | 82;
  /** Serve the stored file untouched, for images that are zoomed into. */
  original?: boolean;
}

/**
 * Files on this site are resized by Next.js. Remote URLs are served as they
 * are, as is a path with a query string, which Next.js refuses to resize.
 */
const RESIZABLE_SOURCE = /^\/(?!\/)[^?]*$/;

export default function PropertyImage({
  src,
  alt,
  sizes,
  imageClassName,
  fallbackClassName,
  priority = false,
  eager = false,
  quality = 75,
  original = false,
}: PropertyImageProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const source = src?.trim();

  if (!source || failedSource === source) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center ${fallbackClassName}`}
      >
        <ImageOff size={28} aria-hidden="true" className="opacity-50" />
      </div>
    );
  }

  return (
    <Image
      src={source}
      alt={alt}
      fill
      sizes={sizes}
      quality={quality}
      unoptimized={original || !RESIZABLE_SOURCE.test(source)}
      preload={priority}
      loading={eager && !priority ? "eager" : undefined}
      className={imageClassName}
      onError={() => setFailedSource(source)}
    />
  );
}
