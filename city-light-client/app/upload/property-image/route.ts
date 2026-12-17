import crypto from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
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

const PROPERTY_IMAGE_URL_PREFIX = "/images/property/";

const getUploadDir = () =>
  path.join(process.cwd(), "public", "images", "property");

async function getUsedImageUrls(cookie: string) {
  const usedUrls = new Set<string>();
  const limit = 100;
  let page = 1;

  while (true) {
    const response = await fetch(
      `${apiProxyTarget}/api/admin/properties?page=${page}&limit=${limit}`,
      {
        headers: { cookie },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error("Could not check remaining properties.");
    }

    const payload = (await response.json()) as {
      data?: Array<{ thumbnail?: string | null; images?: string[] }>;
      meta?: { totalPages?: number };
    };
    const properties = Array.isArray(payload.data) ? payload.data : [];

    properties.forEach((property) => {
      if (property.thumbnail) {
        usedUrls.add(property.thumbnail);
      }

      property.images?.forEach((image) => {
        if (image) {
          usedUrls.add(image);
        }
      });
    });

    const totalPages = payload.meta?.totalPages ?? 1;

    if (page >= totalPages) {
      break;
    }

    page += 1;
  }

  return usedUrls;
}

export async function DELETE(request: Request) {
  const cookie = request.headers.get("cookie");

  if (!cookie || !(await isAuthenticatedAdmin(request))) {
    return NextResponse.json(
      {
        success: false,
        statusCode: 401,
        message: "You are not logged in. Please log in to access this resource.",
      },
      { status: 401 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    urls?: unknown;
  } | null;

  if (
    !body ||
    !Array.isArray(body.urls) ||
    !body.urls.every((url): url is string => typeof url === "string")
  ) {
    return NextResponse.json(
      {
        success: false,
        statusCode: 400,
        message: "Image URLs must be provided as an array of strings.",
      },
      { status: 400 },
    );
  }

  let usedUrls: Set<string>;

  try {
    usedUrls = await getUsedImageUrls(cookie);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        statusCode: 502,
        message:
          error instanceof Error
            ? error.message
            : "Could not check remaining properties.",
      },
      { status: 502 },
    );
  }

  const uploadDir = getUploadDir();
  const deletedFiles: string[] = [];

  for (const url of new Set(body.urls)) {
    if (!url.startsWith(PROPERTY_IMAGE_URL_PREFIX) || usedUrls.has(url)) {
      continue;
    }

    const filename = path.posix.basename(url.slice(PROPERTY_IMAGE_URL_PREFIX.length));

    if (!filename || filename === "." || filename === "..") {
      continue;
    }

    try {
      await unlink(path.join(uploadDir, filename));
      deletedFiles.push(filename);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        return NextResponse.json(
          {
            success: false,
            statusCode: 500,
            message:
              error instanceof Error
                ? `Unable to delete image file: ${error.message}`
                : "Unable to delete image file.",
          },
          { status: 500 },
        );
      }
    }
  }

  return NextResponse.json({
    success: true,
    statusCode: 200,
    message: "Property images cleaned up successfully",
    data: { deleted: deletedFiles },
  });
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

  const uploadDir = getUploadDir();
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
