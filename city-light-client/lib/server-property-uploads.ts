import "server-only";
import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { apiOrigin } from "@/lib/api-origin";

/** Public URL prefix of each upload folder, with the folder under `public`. */
export const PROPERTY_UPLOADS = {
  image: { urlPrefix: "/images/property/", segments: ["images", "property"] },
  brochure: {
    urlPrefix: "/brochures/property/",
    segments: ["brochures", "property"],
  },
} as const;

type PropertyUploadKind = keyof typeof PROPERTY_UPLOADS;

export function uploadError(statusCode: number, message: string) {
  return NextResponse.json(
    { success: false, statusCode, message },
    { status: statusCode },
  );
}

export const unauthorizedUpload = () =>
  uploadError(
    401,
    "You are not logged in. Please log in to access this resource.",
  );

export async function isAuthenticatedAdmin(request: Request) {
  const cookie = request.headers.get("cookie");

  if (!cookie) {
    return false;
  }

  try {
    const response = await fetch(`${apiOrigin}/api/auth/me`, {
      headers: { cookie },
      cache: "no-store",
    });

    return response.ok;
  } catch {
    return false;
  }
}

function getUploadDir(kind: PropertyUploadKind) {
  return path.join(
    process.cwd(),
    "public",
    ...PROPERTY_UPLOADS[kind].segments,
  );
}

/**
 * File on disk for an uploaded property URL, or null when the URL is not one
 * of ours. Only the base name is used, so a URL cannot leave its folder.
 */
export function resolveUploadedFile(url: string): string | null {
  for (const kind of Object.keys(PROPERTY_UPLOADS) as PropertyUploadKind[]) {
    const { urlPrefix } = PROPERTY_UPLOADS[kind];

    if (url.startsWith(urlPrefix)) {
      const filename = path.basename(url.slice(urlPrefix.length));

      return filename && filename !== "." && filename !== ".."
        ? path.join(getUploadDir(kind), filename)
        : null;
    }
  }

  return null;
}

export async function savePropertyUpload(
  kind: PropertyUploadKind,
  file: File,
  extension: string,
) {
  const uploadDir = getUploadDir(kind);
  const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${extension}`;

  try {
    await mkdir(uploadDir, { recursive: true });
    await writeFile(
      path.join(uploadDir, filename),
      Buffer.from(await file.arrayBuffer()),
    );
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;

    // Serverless hosts such as Vercel do not allow writing to `public`.
    return uploadError(
      500,
      code === "EROFS" || code === "ENOENT"
        ? "This server cannot store uploaded files. Paste a link to the file instead."
        : "Unable to save the uploaded file.",
    );
  }

  return NextResponse.json(
    {
      success: true,
      statusCode: 201,
      message: "File uploaded successfully",
      data: {
        url: `${PROPERTY_UPLOADS[kind].urlPrefix}${filename}`,
        filename,
        size: file.size,
      },
    },
    { status: 201 },
  );
}
