import "server-only";
import crypto from "node:crypto";

/**
 * Keeps the anonymous visit counter honest without identifying anyone. A visit
 * is counted when a browser on this site asks, once a day. The IP address is
 * only held as a salted hash, in memory, until the day ends.
 */

export const VISIT_COOKIE = "visit_day";
/** Enough for an office or mobile network behind one address. */
export const DAILY_LIMIT_PER_ADDRESS = 30;
const MAX_TRACKED_ADDRESSES = 20_000;
const BOTS = /bot|crawl|spider|slurp|curl|wget|python|httpclient|scrapy/i;

const salt = crypto.randomBytes(16);
let trackedDay = "";
const counts = new Map<string, number>();

/** Only browsers send these, and a page cannot forge them for another site. */
export function isOwnBrowserRequest(headers: Headers) {
  if (BOTS.test(headers.get("user-agent") ?? "bot")) {
    return false;
  }

  const site = headers.get("sec-fetch-site");
  if (site) {
    return site === "same-origin";
  }

  const origin = headers.get("origin");
  const host = headers.get("x-forwarded-host") ?? headers.get("host");

  return Boolean(origin && URL.canParse(origin) && new URL(origin).host === host);
}

/** True if this address may add another visit today. */
export function takeVisitSlot(headers: Headers, day: string) {
  if (day !== trackedDay) {
    trackedDay = day;
    counts.clear();
  }

  // Set by the host's proxy; the first entry is the visitor.
  const address =
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headers.get("x-real-ip") ??
    "unknown";
  const key = crypto.createHmac("sha256", salt).update(address).digest("base64");
  const used = counts.get(key) ?? 0;

  if (
    used >= DAILY_LIMIT_PER_ADDRESS ||
    (used === 0 && counts.size >= MAX_TRACKED_ADDRESSES)
  ) {
    return false;
  }

  counts.set(key, used + 1);
  return true;
}
