import "server-only";

/** API server used by server-side code. Matches the rewrite in `next.config.ts`. */
export const apiOrigin = (
  process.env.NODE_ENV === "development"
    ? process.env.DEVELOPMENT_API_PROXY_TARGET || "http://127.0.0.1:5001"
    : process.env.API_PROXY_TARGET || "https://city-light-server.vercel.app"
).replace(/\/+$/, "");
