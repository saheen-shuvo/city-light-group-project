import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

const allowedMimeExtensions: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

const apiProxyTarget = (
  process.env.API_PROXY_TARGET || "https://city-light-server.vercel.app"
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

  const extension = allowedMimeExtensions[file.type];

  if (!extension) {
    return NextResponse.json(
      {
        success: false,
        statusCode: 400,
        message: "Only JPG, PNG, WebP, GIF, or AVIF images are allowed.",
      },
      { status: 400 },
    );
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return NextResponse.json(
      {
        success: false,
        statusCode: 413,
        message: "Image must be 10MB or smaller.",
      },
      { status: 413 },
    );
  }

  const uploadDir = path.join(
    process.cwd(),
    "public",
    "images",
    "property",
  );
  const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${extension}`;

  try {
    await mkdir(uploadDir, { recursive: true });
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, filename), buffer);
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
      message: "Image uploaded successfully",
      data: {
        url: `/images/property/${filename}`,
        filename,
        size: file.size,
      },
    },
    { status: 201 },
  );
}
