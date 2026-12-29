import { unlink } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { apiOrigin } from "@/lib/api-origin";
import { refuseCrossSite } from "@/lib/server-csrf";
import {
  isAuthenticatedAdmin,
  resolveUploadedFile,
  savePropertyUpload,
} from "@/lib/server-property-uploads";

export const runtime = "nodejs";

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

const allowedMimeExtensions: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

async function getUsedFileUrls(cookie: string) {
  const usedUrls = new Set<string>();
  const limit = 100;
  let page = 1;

  while (true) {
    const response = await fetch(
      `${apiOrigin}/api/admin/properties?page=${page}&limit=${limit}`,
      {
        headers: { cookie },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error("Could not check remaining properties.");
    }

    const payload = (await response.json()) as {
      data?: Array<{
        images?: string[];
        floorPlans?: string[];
        brochureUrl?: string | null;
      }>;
      meta?: { totalPages?: number };
    };
    const properties = Array.isArray(payload.data) ? payload.data : [];

    properties.forEach((property) => {
      [
        ...(property.images ?? []),
        ...(property.floorPlans ?? []),
        property.brochureUrl,
      ].forEach((url) => {
        if (url) {
          usedUrls.add(url);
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

/** Removes uploaded property images, floor plans and brochures nobody uses. */
export async function DELETE(request: Request) {
  const refused = refuseCrossSite(request);

  if (refused) {
    return refused;
  }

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
    usedUrls = await getUsedFileUrls(cookie);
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

  const deletedFiles: string[] = [];

  for (const url of new Set(body.urls)) {
    const filePath = usedUrls.has(url) ? null : resolveUploadedFile(url);

    if (!filePath) {
      continue;
    }

    try {
      await unlink(filePath);
      deletedFiles.push(path.basename(filePath));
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
    message: "Property files cleaned up successfully",
    data: { deleted: deletedFiles },
  });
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

  return savePropertyUpload("image", file, extension);
}
