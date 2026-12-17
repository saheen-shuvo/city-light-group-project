function normalizeSiteUrl(value: string) {
  if (/^[a-z][a-z\d+.-]*:\/\//i.test(value) && !/^https?:\/\//i.test(value)) {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.");
  }

  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  const url = new URL(withProtocol);

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.");
  }

  return new URL(url.origin);
}

function isLocalHost(hostname: string) {
  return (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]"
  );
}

const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
const vercelUrl =
  process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
  process.env.VERCEL_URL?.trim();
const candidateUrl = configuredUrl || vercelUrl || "http://localhost:3000";
let normalizedUrl = normalizeSiteUrl(candidateUrl);

if (process.env.VERCEL && isLocalHost(normalizedUrl.hostname)) {
  if (!vercelUrl) {
    throw new Error(
      "Set NEXT_PUBLIC_SITE_URL to the public production origin before deploying to Vercel.",
    );
  }

  normalizedUrl = normalizeSiteUrl(vercelUrl);
}

export const siteUrl = new URL(normalizedUrl.origin);
