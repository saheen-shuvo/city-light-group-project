import { NextResponse } from "next/server";
import { apiOrigin } from "@/lib/api-origin";
import {
  isOwnBrowserRequest,
  takeVisitSlot,
  VISIT_COOKIE,
} from "@/lib/server-visit-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The total lives in the API's database: this host's disk may be read-only. */
async function recordVisit() {
  const key = process.env.VISITS_KEY;

  if (!key) {
    console.error("[visits] VISITS_KEY is not set, so visits are not counted");
    return false;
  }

  try {
    const response = await fetch(`${apiOrigin}/api/visits`, {
      method: "POST",
      headers: { "x-visits-key": key },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      console.error("[visits] the API refused a visit", response.status);
    }

    return response.ok;
  } catch {
    console.error("[visits] could not reach the API");
    return false;
  }
}

/** The browser learns nothing from this: the figures are for the dashboard. */
export async function POST(request: Request) {
  if (!isOwnBrowserRequest(request.headers)) {
    return NextResponse.json(
      { success: false, statusCode: 403, message: "Visit not accepted" },
      { status: 403 },
    );
  }

  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Dhaka",
  });
  const counted = request.headers
    .get("cookie")
    ?.includes(`${VISIT_COOKIE}=${today}`);
  const response = new NextResponse(null, { status: 204 });

  if (
    !counted &&
    takeVisitSlot(request.headers, today) &&
    (await recordVisit())
  ) {
    // Holds the date only. No identifier.
    response.cookies.set(VISIT_COOKIE, today, {
      httpOnly: true,
      sameSite: "lax",
      secure: new URL(request.url).protocol === "https:",
      path: "/stats",
      maxAge: 24 * 60 * 60,
    });
  }

  return response;
}
