import type { NextConfig } from "next";

// Browser requests go to /api on this app and are proxied to the API server.
// Proxying keeps them same-origin so the backend's httpOnly auth cookies are
// stored and sent reliably (cross-site Lax cookies are not sent on fetch).
const apiProxyTarget = (
  process.env.NODE_ENV === "development"
    ? process.env.DEVELOPMENT_API_PROXY_TARGET ||
      "http://127.0.0.1:5001"
    : process.env.API_PROXY_TARGET || "https://city-light-server.vercel.app"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // 75 for cards and thumbnails, 82 for large views and floor plans.
  images: { qualities: [75, 82] },
  // The stylesheets are small, and inlining them removes render-blocking requests.
  experimental: { inlineCss: true },
  env: {
    // Vercel cannot store uploaded files. The NODE_ENV check keeps local
    // development working when VERCEL is in a pulled .env file.
    NEXT_PUBLIC_UPLOADS_DISABLED:
      process.env.VERCEL === "1" && process.env.NODE_ENV === "production"
        ? "1"
        : "",
  },
  async redirects() {
    // Addresses of static JPEGs that were replaced by WebP files.
    const replacedImages = [
      ...[1, 2, 3, 4, 5].map((n) => `/images/banner/building-${n}`),
      "/images/construction-status/pallabi",
      "/images/property-skyline-apartment",
    ].map((path) => ({
      source: `${path}.jpg`,
      destination: `${path}.webp`,
      permanent: true,
    }));

    return [
      ...replacedImages,
      { source: "/", destination: "/en", permanent: true },
      {
        source: "/about",
        destination: "/en/about",
        permanent: true,
      },
      {
        source: "/properties",
        destination: "/en/properties",
        permanent: true,
      },
      {
        source: "/properties/:slug",
        destination: "/en/properties/:slug",
        permanent: true,
      },
      {
        source: "/testimonials",
        destination: "/en/testimonials",
        permanent: true,
      },
      {
        source: "/contact",
        destination: "/en/contact",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiProxyTarget}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
