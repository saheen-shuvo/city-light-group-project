import "server-only";
import { NextResponse } from "next/server";

/**
 * The admin cookie is sent with requests made by other sites, and a form can
 * post multipart data without a preflight. Returns a refusal for a write that
 * another site started, otherwise null. Mirrors the API's csrfGuard.
 */
export function refuseCrossSite(request: Request) {
  const site = request.headers.get("sec-fetch-site");

  if (site === "same-origin" || site === "none") {
    return null;
  }

  const origin = request.headers.get("origin");
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const allowed =
    origin === null
      ? site === null
      : URL.canParse(origin) && new URL(origin).host === host;

  return allowed
    ? null
    : NextResponse.json(
        { success: false, statusCode: 403, message: "Cross-site request refused" },
        { status: 403 },
      );
}
