import { lstat, mkdir, readdir, realpath, rename } from "node:fs/promises";
import path from "node:path";

/**
 * Finds uploaded files that no database record mentions. Uploads are never
 * deleted while the site runs: a save can reuse a URL at any moment, so cleanup
 * is a separate step that a person starts.
 */

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"];

// The same folders and names that the web app uploads into (lib/server-media.ts).
// Nothing outside these folders is ever listed or moved.
const FOLDERS = [
  { folder: "images/property", extensions: IMAGE_EXTENSIONS },
  { folder: "images/reviews", extensions: IMAGE_EXTENSIONS },
  { folder: "brochures/property", extensions: [".pdf"] },
];
const FILENAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

export const TRASH_FOLDER = ".trash";
export const MIN_AGE_DAYS = 1;
export const DEFAULT_AGE_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface MediaFile {
  /** Path below the media root, such as `images/property/a.webp`. */
  path: string;
  name: string;
  size: number;
  modified: number;
}

/** Regular files in the managed folders. Symlinks are never followed or listed. */
export async function listMediaFiles(root: string): Promise<MediaFile[]> {
  const realRoot = await realpath(root);
  const files: MediaFile[] = [];

  for (const { folder, extensions } of FOLDERS) {
    let directory: string;

    try {
      directory = await realpath(path.join(realRoot, folder));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") continue;
      throw error;
    }

    // A folder that is a link to somewhere else is left alone.
    if (directory !== path.join(realRoot, folder)) continue;

    for (const name of await readdir(directory)) {
      if (!FILENAME_PATTERN.test(name) || !extensions.includes(path.extname(name).toLowerCase())) {
        continue;
      }

      const stats = await lstat(path.join(directory, name));

      if (stats.isFile()) {
        files.push({ path: `${folder}/${name}`, name, size: stats.size, modified: stats.mtimeMs });
      }
    }
  }

  return files;
}

/** Every stored value that might point at an upload, joined for searching. */
export function buildReferenceText(values: string[]) {
  const decoded = values.map((value) => {
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  });

  return [...values, ...decoded].join("\n");
}

/**
 * A file is in use when its name appears anywhere in the database: in any
 * column, as a path, a full URL or a link inside a text. This errs towards
 * keeping files.
 */
export function findOrphans(files: MediaFile[], references: string, minAgeDays: number, now: number) {
  const unused = files.filter((file) => !references.includes(file.name));
  const orphans = unused.filter((file) => now - file.modified >= minAgeDays * DAY_MS);

  return { orphans, tooNew: unused.length - orphans.length };
}

/** Upload URLs that are stored in the database but have no file. */
export function findMissing(files: MediaFile[], references: string) {
  const present = new Set(files.map((file) => file.path));
  const pattern = /(?<![A-Za-z0-9._-])\/((?:images\/(?:property|reviews)|brochures\/property)\/[A-Za-z0-9][A-Za-z0-9._-]*\.[A-Za-z0-9]+)/g;

  return [...new Set([...references.matchAll(pattern)].map((match) => match[1] as string))].filter(
    (url) => !present.has(url),
  );
}

export interface CleanupOptions {
  root: string;
  /** Reads the database. Called again right before files are moved. */
  readReferences: () => Promise<string[]>;
  minAgeDays?: number;
  apply?: boolean;
  allowMissing?: boolean;
  now?: number;
}

export async function cleanUpOrphans({
  root,
  readReferences,
  minAgeDays = DEFAULT_AGE_DAYS,
  apply = false,
  allowMissing = false,
  now = Date.now(),
}: CleanupOptions) {
  if (!Number.isFinite(minAgeDays) || minAgeDays < MIN_AGE_DAYS) {
    throw new Error(`The minimum age is ${MIN_AGE_DAYS} day.`);
  }

  const files = await listMediaFiles(root);
  let references = buildReferenceText(await readReferences());
  const { orphans, tooNew } = findOrphans(files, references, minAgeDays, now);
  const missing = findMissing(files, references);
  const report = {
    scanned: files.length,
    orphans,
    tooNew,
    missing,
    moved: [] as string[],
    failed: [] as string[],
    trash: null as string | null,
  };

  if (!apply || orphans.length === 0) {
    return report;
  }

  // Both point to the wrong database or the wrong folder.
  if (files.every((file) => !references.includes(file.name))) {
    throw new Error("Nothing in the database refers to any of these files. Nothing was moved.");
  }

  if (missing.length > 0 && !allowMissing) {
    throw new Error(
      `${missing.length} upload(s) named in the database are not in this folder. Nothing was moved.`,
    );
  }

  const realRoot = await realpath(root);
  const trash = path.join(realRoot, TRASH_FOLDER, new Date(now).toISOString().replaceAll(":", "-"));

  // Looked up again, in case something was saved since the scan.
  references = buildReferenceText(await readReferences());

  for (const file of orphans) {
    if (references.includes(file.name)) continue;

    try {
      const target = path.join(trash, file.path);
      await mkdir(path.dirname(target), { recursive: true });
      // Moved, not deleted: moving it back restores it.
      await rename(path.join(realRoot, file.path), target);
      report.moved.push(file.path);
      report.trash = trash;
    } catch {
      report.failed.push(file.path);
    }
  }

  return report;
}
