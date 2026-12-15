import type { NextConfig } from "next";

// Browser requests go to /api on this app and are proxied to the API server.
// Proxying keeps them same-origin so the backend's httpOnly auth cookies are
// stored and sent reliably (cross-site Lax cookies are not sent on fetch).
const apiProxyTarget = (
  process.env.API_PROXY_TARGET || "https://city-light-server.vercel.app"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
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
