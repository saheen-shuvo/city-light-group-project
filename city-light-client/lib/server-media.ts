import "server-only";
import { constants } from "node:fs";
import { mkdir, open, realpath, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Where uploaded media lives. Public URLs are `urlPrefix + filename`, and the
 * same folders exist under MEDIA_ROOT. Floor plans share the `image` folder.
 */
export const MEDIA_KINDS = {
  image: {
    urlPrefix: "/images/property/",
    segments: ["images", "property"],
    extensions: [".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"],
  },
  review: {
    urlPrefix: "/images/reviews/",
    segments: ["images", "reviews"],
    extensions: [".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"],
  },
  brochure: {
    urlPrefix: "/brochures/property/",
    segments: ["brochures", "property"],
    extensions: [".pdf"],
  },
} as const;

export type MediaKind = keyof typeof MEDIA_KINDS;

/** No separators and no leading dot, so a name cannot leave its folder. */
const FILENAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/**
 * Why this deployment cannot store files, or null when it can. A Vercel
 * deployment never can, whatever MEDIA_ROOT says: its disk does not persist.
 */
export function getStorageProblem(): "vercel" | "unconfigured" | null {
  if (process.env.NODE_ENV !== "production") {
    return null;
  }

  if (process.env.VERCEL === "1") {
    return "vercel";
  }

  return path.isAbsolute(process.env.MEDIA_ROOT?.trim() ?? "")
    ? null
    : "unconfigured";
}

/**
 * MEDIA_ROOT, or `public/` outside production. Read on each call rather than on
 * import, so that `next build` does not need it.
 */
export function getMediaRoot(): string {
  if (getStorageProblem()) {
    throw new Error("This deployment has no persistent media storage.");
  }

  const configured = process.env.MEDIA_ROOT?.trim();

  return configured
    ? path.resolve(/* turbopackIgnore: true */ configured)
    : path.join(/* turbopackIgnore: true */ process.cwd(), "public");
}

function isAllowedFilename(kind: MediaKind, filename: string) {
  const extensions: readonly string[] = MEDIA_KINDS[kind].extensions;

  return (
    FILENAME_PATTERN.test(filename) &&
    extensions.includes(path.extname(filename).toLowerCase())
  );
}

const isMissing = (error: unknown) =>
  ["ENOENT", "ENOTDIR", "ELOOP"].includes(
    (error as NodeJS.ErrnoException).code ?? "",
  );

/**
 * Real folder of a kind, or null when it does not exist or a symlink inside
 * MEDIA_ROOT leads outside it. MEDIA_ROOT itself may be a symlink.
 */
async function getMediaDir(kind: MediaKind): Promise<string | null> {
  const root = getMediaRoot();

  try {
    const [realRoot, realDir] = await Promise.all([
      realpath(/* turbopackIgnore: true */ root),
      realpath(path.join(/* turbopackIgnore: true */ root, ...MEDIA_KINDS[kind].segments)),
    ]);

    return realDir.startsWith(realRoot + path.sep) ? realDir : null;
  } catch (error) {
    if (isMissing(error)) {
      return null;
    }

    throw error;
  }
}

/**
 * Opens a stored file for reading, or returns null when there is no such
 * regular file. Symlinks are never followed. The caller closes the handle.
 */
export async function openMediaFile(kind: MediaKind, filename: string) {
  // Without storage there is nothing to serve beyond what is in `public/`,
  // which Next.js (or Vercel) answers before this code runs.
  if (getStorageProblem() || !isAllowedFilename(kind, filename)) {
    return null;
  }

  const dir = await getMediaDir(kind);

  if (!dir) {
    return null;
  }

  let handle;

  try {
    // Non-blocking, so that a named pipe cannot hang the request.
    handle = await open(
      path.join(/* turbopackIgnore: true */ dir, filename),
      constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK,
    );
  } catch (error) {
    if (isMissing(error)) {
      return null;
    }

    throw error;
  }

  const stats = await handle.stat();

  if (!stats.isFile()) {
    await handle.close();
    return null;
  }

  return { handle, stats };
}

/** Writes a new file and returns its public URL. Never overwrites. */
export async function saveMediaFile(
  kind: MediaKind,
  filename: string,
  data: Buffer,
): Promise<string> {
  if (!isAllowedFilename(kind, filename)) {
    throw new Error("Invalid media filename.");
  }

  const { segments, urlPrefix } = MEDIA_KINDS[kind];

  await mkdir(path.join(/* turbopackIgnore: true */ getMediaRoot(), ...segments), { recursive: true });

  const dir = await getMediaDir(kind);

  if (!dir) {
    throw new Error("The media folder is outside MEDIA_ROOT.");
  }

  const filePath = path.join(/* turbopackIgnore: true */ dir, filename);

  try {
    await writeFile(filePath, data, { flag: "wx" });
  } catch (error) {
    // Remove a partly written file, but never one that was already there.
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") {
      await unlink(filePath).catch(() => {});
    }

    throw error;
  }

  return `${urlPrefix}${filename}`;
}
