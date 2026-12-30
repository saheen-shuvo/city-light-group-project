import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { refuseCrossSite } from "@/lib/server-csrf";
import {
  optimizeUpload,
  refuseWithoutStorage,
  withUploadAdmission,
} from "@/lib/server-property-uploads";
import { saveMediaFile } from "@/lib/server-media";

export const runtime = "nodejs";

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

// Must be the same API that next.config.ts proxies to. Otherwise a review is
// deleted on one server while this route checks another.
const apiProxyTarget = (
  process.env.NODE_ENV === "development"
    ? process.env.DEVELOPMENT_API_PROXY_TARGET || "http://127.0.0.1:5001"
    : process.env.API_PROXY_TARGET || "https://city-light-server.vercel.app"
).replace(/\/+$/, "");

async function isAuthenticatedAdmin(request: Request) {
  const cookie = request.headers.get("cookie");

  if (!cookie) {
    return false;
  }

  try {
    const response = await fetch(`${apiProxyTarget}/api/auth/me`, {
      headers: { cookie },
      cache: "no-store",
    });

    return response.ok;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const refused = refuseCrossSite(request);

  if (refused) {
    return refused;
  }

  const isAdmin = await isAuthenticatedAdmin(request);

  if (!isAdmin) {
    return NextResponse.json(
      {
        success: false,
        statusCode: 401,
        message: "You are not logged in. Please log in to access this resource.",
      },
      { status: 401 },
    );
  }

  const unavailable = refuseWithoutStorage();

  if (unavailable) {
    return unavailable;
  }

  return withUploadAdmission(request, async () => {
    let formData: FormData;

    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        {
          success: false,
          statusCode: 400,
          message: "Invalid upload request.",
        },
        { status: 400 },
      );
    }

    const file = formData.get("image");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        {
          success: false,
          statusCode: 400,
          message: "Image file is required.",
        },
        { status: 400 },
      );
    }

    if (!allowedMimeTypes.has(file.type)) {
      return NextResponse.json(
        {
          success: false,
          statusCode: 400,
          message: "Only JPG, PNG, WebP, GIF, or AVIF images are allowed.",
        },
        { status: 400 },
      );
    }

    const data = await optimizeUpload(file, "review");

    if (data instanceof Response) {
      return data;
    }

    const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.webp`;
    let url: string;

    try {
      url = await saveMediaFile("review", filename, data);
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          statusCode: 500,
          message:
            error instanceof Error
              ? `Unable to save the uploaded image: ${error.message}`
              : "Unable to save the uploaded image.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        statusCode: 201,
        message: "Review image uploaded successfully",
        data: {
          url,
          filename,
          size: data.length,
        },
      },
      { status: 201 },
    );
  });
}
