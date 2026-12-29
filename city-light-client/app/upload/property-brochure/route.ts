import { refuseCrossSite } from "@/lib/server-csrf";
import {
  isAuthenticatedAdmin,
  savePropertyUpload,
  unauthorizedUpload,
  uploadError,
} from "@/lib/server-property-uploads";

export const runtime = "nodejs";

const MAX_BROCHURE_SIZE_BYTES = 20 * 1024 * 1024;
const PDF_SIGNATURE = "%PDF-";

export async function POST(request: Request) {
  const refused = refuseCrossSite(request);

  if (refused) {
    return refused;
  }

  if (!(await isAuthenticatedAdmin(request))) {
    return unauthorizedUpload();
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("brochure");

  if (!file || typeof file === "string") {
    return uploadError(400, "Brochure file is required.");
  }

  if (file.size > MAX_BROCHURE_SIZE_BYTES) {
    return uploadError(413, "Brochure must be 20MB or smaller.");
  }

  // Check the content too: the type sent by the browser follows the file name.
  const signature = await file.slice(0, PDF_SIGNATURE.length).text();

  if (file.type !== "application/pdf" || signature !== PDF_SIGNATURE) {
    return uploadError(400, "Only PDF brochures are allowed.");
  }

  return savePropertyUpload("brochure", file, ".pdf");
}
