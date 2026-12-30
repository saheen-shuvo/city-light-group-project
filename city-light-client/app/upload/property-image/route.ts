import { NextResponse } from "next/server";
import { refuseCrossSite } from "@/lib/server-csrf";
import {
  isAuthenticatedAdmin,
  optimizeUpload,
  refuseWithoutStorage,
  withUploadAdmission,
  savePropertyUpload,
} from "@/lib/server-property-uploads";

export const runtime = "nodejs";

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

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

    const purpose = formData.get("purpose");

    if (purpose !== "property" && purpose !== "floor-plan") {
      return NextResponse.json(
        {
          success: false,
          statusCode: 400,
          message: "Upload purpose must be property or floor-plan.",
        },
        { status: 400 },
      );
    }

    const data = await optimizeUpload(file, purpose);

    return data instanceof Response
      ? data
      : savePropertyUpload("image", data, ".webp");
  });
}
