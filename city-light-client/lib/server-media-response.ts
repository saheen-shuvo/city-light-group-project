import "server-only";
import path from "node:path";
import { Readable } from "node:stream";
import { openMediaFile, type MediaKind } from "@/lib/server-media";

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".pdf": "application/pdf",
};

/** Names given to uploads are never reused, so their content never changes. */
const UPLOADED_NAME_PATTERN = /^\d{13}-[0-9a-f]{16}\./;

/**
 * The single byte range asked for, "unsatisfiable", or null to send the whole
 * file (no header, or one this server does not handle, such as several ranges).
 */
function parseRange(header: string | null, size: number) {
  const match = header?.match(/^bytes=(\d*)-(\d*)$/);

  if (!match || (!match[1] && !match[2])) {
    return null;
  }

  const [, first, last] = match;
  const start = first ? Number(first) : Math.max(size - Number(last), 0);
  const end = first && last ? Math.min(Number(last), size - 1) : size - 1;

  if (first && last && Number(last) < Number(first)) {
    return null;
  }

  return start <= end ? { start, end } : ("unsatisfiable" as const);
}

function isNotModified(request: Request, etag: string, modified: Date) {
  const noneMatch = request.headers.get("if-none-match");

  if (noneMatch) {
    return noneMatch
      .split(",")
      .some((tag) => tag.trim() === "*" || tag.trim() === etag);
  }

  const since = Date.parse(request.headers.get("if-modified-since") ?? "");

  return !Number.isNaN(since) && Date.parse(modified.toUTCString()) <= since;
}

const notFound = () =>
  new Response("Not found", {
    status: 404,
    headers: { "Cache-Control": "no-store" },
  });

/**
 * Answers GET and HEAD for one uploaded file. Next.js removes Content-Length
 * from route handler responses, so none is set here.
 */
export async function serveMedia(
  kind: MediaKind,
  request: Request,
  params: Promise<{ filename: string }>,
): Promise<Response> {
  const { filename } = await params;
  let file;

  try {
    file = await openMediaFile(kind, filename);
  } catch (error) {
    console.error("Unable to read uploaded media:", error);
    return new Response("Unable to read the file.", { status: 500 });
  }

  if (!file) {
    return notFound();
  }

  const { handle, stats } = file;
  const etag = `"${stats.size.toString(16)}-${Math.floor(stats.mtimeMs).toString(16)}"`;
  const headers = new Headers({
    "Accept-Ranges": "bytes",
    "Cache-Control": UPLOADED_NAME_PATTERN.test(filename)
      ? "public, max-age=31536000, immutable"
      : "public, max-age=0, must-revalidate",
    "Content-Type": CONTENT_TYPES[path.extname(filename).toLowerCase()],
    ETag: etag,
    "Last-Modified": stats.mtime.toUTCString(),
    "X-Content-Type-Options": "nosniff",
  });

  // Shown in the browser's viewer. No file name here: it would override the one
  // that the download link gives the brochure.
  if (kind === "brochure") {
    headers.set("Content-Disposition", "inline");
  }

  if (isNotModified(request, etag, stats.mtime)) {
    await handle.close();
    return new Response(null, { status: 304, headers });
  }

  // A range is honoured only for the version the client already has part of.
  const ifRange = request.headers.get("if-range");
  const range =
    request.method === "GET" &&
    (!ifRange || ifRange === etag || ifRange === headers.get("Last-Modified"))
      ? parseRange(request.headers.get("range"), stats.size)
      : null;

  if (range === "unsatisfiable") {
    await handle.close();
    headers.set("Content-Range", `bytes */${stats.size}`);
    return new Response(null, { status: 416, headers });
  }

  if (range) {
    headers.set(
      "Content-Range",
      `bytes ${range.start}-${range.end}/${stats.size}`,
    );
  }

  const status = range ? 206 : 200;

  if (request.method === "HEAD" || stats.size === 0) {
    await handle.close();
    return new Response(null, { status, headers });
  }

  // The stream closes the handle when it ends or the client goes away.
  const stream = handle.createReadStream(range ?? {});

  return new Response(Readable.toWeb(stream) as ReadableStream, {
    status,
    headers,
  });
}
