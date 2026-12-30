import {
  BROCHURE_ERROR_MESSAGES,
  MAX_BROCHURE_UPLOAD_BYTES,
} from "@/lib/media-uploads";
import { refuseCrossSite } from "@/lib/server-csrf";
import { findPdfProblem } from "@/lib/server-pdf-check";
import {
  isAuthenticatedAdmin,
  refuseWithoutStorage,
  savePropertyUpload,
  unauthorizedUpload,
  uploadError,
  withUploadAdmission,
} from "@/lib/server-property-uploads";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const refused = refuseCrossSite(request);

  if (refused) {
    return refused;
  }

  if (!(await isAuthenticatedAdmin(request))) {
    return unauthorizedUpload();
  }

  const unavailable = refuseWithoutStorage();

  if (unavailable) {
    return unavailable;
  }

  return withUploadAdmission(
    request,
    async () => {
      const formData = await request.formData().catch(() => null);
      const file = formData?.get("brochure");

      if (!file || typeof file === "string") {
        return uploadError(400, "Brochure file is required.");
      }

      if (file.size > MAX_BROCHURE_UPLOAD_BYTES) {
        return uploadError(413, BROCHURE_ERROR_MESSAGES["too-large"]);
      }

      if (file.type !== "application/pdf") {
        return uploadError(400, "Only PDF brochures are allowed.");
      }

      // The browser's type follows the file name, so the content is checked too.
      // The uploaded name is ignored: the stored one is generated.
      const data = Buffer.from(await file.arrayBuffer());
      const problem = findPdfProblem(data);

      return problem
        ? uploadError(
            problem === "too-large" ? 413 : 400,
            BROCHURE_ERROR_MESSAGES[problem],
          )
        : savePropertyUpload("brochure", data, ".pdf");
    },
    MAX_BROCHURE_UPLOAD_BYTES,
    BROCHURE_ERROR_MESSAGES["too-large"],
  );
}
