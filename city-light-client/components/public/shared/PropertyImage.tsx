"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

interface PropertyImageProps {
  src?: string | null;
  alt: string;
  sizes: string;
  imageClassName: string;
  fallbackClassName: string;
  priority?: boolean;
  /** Resize local images with next/image. Remote URLs are always served as is. */
  optimize?: boolean;
}

export default function PropertyImage({
  src,
  alt,
  sizes,
  imageClassName,
  fallbackClassName,
  priority = false,
  optimize = false,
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
      unoptimized={!(optimize && source.startsWith("/"))}
      priority={priority}
      className={imageClassName}
      onError={() => setFailedSource(source)}
    />
  );
}
