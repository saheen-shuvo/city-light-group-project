import "server-only";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { apiOrigin } from "@/lib/api-origin";
import {
  IMAGE_ERROR_MESSAGES,
  STORAGE_NOT_CONFIGURED_MESSAGE,
  UPLOADS_DISABLED_MESSAGE,
} from "@/lib/media-uploads";
import {
  admitImageUpload,
  ImageUploadError,
  MAX_IMAGE_SIZE_BYTES,
  optimizeImage,
  type ImagePurpose,
} from "@/lib/server-image-optimizer";
import { getStorageProblem, saveMediaFile } from "@/lib/server-media";

export function uploadError(statusCode: number, message: string) {
  return NextResponse.json(
    { success: false, statusCode, message },
    { status: statusCode },
  );
}

/** The response for a deployment that cannot store files, otherwise null. */
export function refuseWithoutStorage() {
  const problem = getStorageProblem();

  if (!problem) {
    return null;
  }

  return problem === "vercel"
    ? uploadError(501, UPLOADS_DISABLED_MESSAGE)
    : uploadError(503, STORAGE_NOT_CONFIGURED_MESSAGE);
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

const IMAGE_ERROR_STATUS = {
  invalid: 400,
  "too-large": 413,
  "too-many-pixels": 413,
  "too-many-frames": 413,
} as const;

/** Room for the multipart boundaries and fields around the file itself. */
const MULTIPART_OVERHEAD_BYTES = 64 * 1024;

/**
 * Runs an upload only if it is small enough and there is room for it.
 * Both are decided before the body is read into memory.
 */
export async function withUploadAdmission(
  request: Request,
  upload: () => Promise<Response>,
  maxFileBytes = MAX_IMAGE_SIZE_BYTES,
  tooLargeMessage: string = IMAGE_ERROR_MESSAGES["too-large"],
): Promise<Response> {
  const length = request.headers.get("content-length");

  if (!length) {
    return uploadError(411, "The upload size is missing.");
  }

  if (Number(length) > maxFileBytes + MULTIPART_OVERHEAD_BYTES) {
    return uploadError(413, tooLargeMessage);
  }

  const release = admitImageUpload();

  if (!release) {
    return uploadError(503, IMAGE_ERROR_MESSAGES.busy);
  }

  try {
    return await upload();
  } finally {
    release();
  }
}

/** The optimized WebP data, or the response explaining why there is none. */
export async function optimizeUpload(file: File, purpose: ImagePurpose) {
  // Checked before the file is copied into memory again.
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return uploadError(413, IMAGE_ERROR_MESSAGES["too-large"]);
  }

  try {
    const input = Buffer.from(await file.arrayBuffer());

    return (await optimizeImage(input, purpose)).data;
  } catch (error) {
    if (!(error instanceof ImageUploadError)) {
      console.error("Unable to process an uploaded image:", error);
      return uploadError(500, "Unable to process the uploaded image.");
    }

    return uploadError(
      IMAGE_ERROR_STATUS[error.problem],
      IMAGE_ERROR_MESSAGES[error.problem],
    );
  }
}

export async function savePropertyUpload(
  kind: "image" | "brochure",
  data: Buffer,
  extension: string,
) {
  const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${extension}`;
  let url: string;

  try {
    url = await saveMediaFile(kind, filename, data);
  } catch (error) {
    console.error("Unable to save an uploaded property file:", error);
    return uploadError(500, "Unable to save the uploaded file.");
  }

  return NextResponse.json(
    {
      success: true,
      statusCode: 201,
      message: "File uploaded successfully",
      data: {
        url,
        filename,
        size: data.length,
      },
    },
    { status: 201 },
  );
}
