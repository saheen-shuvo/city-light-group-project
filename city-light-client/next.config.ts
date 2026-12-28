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
  async redirects() {
    return [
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
