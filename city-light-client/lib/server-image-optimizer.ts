import "server-only";
import sharp, { type WebpOptions } from "sharp";

/**
 * Turns an uploaded image into the WebP file that is stored. Kept free of `@/`
 * imports so that its tests can load it with plain Node.
 */

export const IMAGE_PROFILES = {
  property: { maxEdge: 2560, quality: 82, smartSubsample: false },
  // Sharper colour edges keep thin lines and small labels readable.
  "floor-plan": { maxEdge: 3200, quality: 92, smartSubsample: true },
  // Large enough for text in screenshots and testimonial cards.
  review: { maxEdge: 1600, quality: 80, smartSubsample: false },
} as const;

export type ImagePurpose = keyof typeof IMAGE_PROFILES;

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
/** Width × height × frames. Decoding needs about 4 bytes of memory for each. */
export const MAX_IMAGE_PIXELS = 60_000_000;

// Animations are held in memory frame by frame, so they get tighter limits.
export const MAX_ANIMATION_FRAMES = 150;
export const MAX_ANIMATION_PIXELS = 30_000_000;
// Decoding AVIF takes about twice the memory of the other formats.
export const MAX_AVIF_PIXELS = 30_000_000;

/** Uploads held in memory at once: the one being processed and those waiting. */
export const MAX_ADMITTED_UPLOADS = 8;

/** A compliant WebP is replaced only when re-encoding saves at least this much. */
const MIN_SAVING = 0.1;
const TIMEOUT_SECONDS = 60;

export type ImageUploadProblem =
  | "invalid"
  | "too-large"
  | "too-many-pixels"
  | "too-many-frames";

export class ImageUploadError extends Error {
  problem: ImageUploadProblem;

  constructor(problem: ImageUploadProblem, cause?: unknown) {
    super(`Image upload refused: ${problem}`, { cause });
    this.problem = problem;
  }
}

/**
 * The format named by the file's first bytes. Checked before decoding, so that
 * SVG, TIFF, PDF and the like never reach their decoders.
 */
function sniffFormat(data: Buffer) {
  const ascii = (start: number, end: number) => data.toString("latin1", start, end);

  if (data.length < 12) return null;
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "jpeg";
  if (ascii(0, 8) === "\x89PNG\r\n\x1a\n") return "png";
  if (ascii(0, 6) === "GIF87a" || ascii(0, 6) === "GIF89a") return "gif";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  if (ascii(4, 8) === "ftyp" && /avif|avis/.test(ascii(8, 32))) return "heif";

  return null;
}

/**
 * True when a WebP holds nothing but picture data: no EXIF, XMP, colour profile,
 * unknown chunk or bytes after the end. Only such a file may be stored as sent.
 */
function isPlainWebp(data: Buffer) {
  const allowed = new Set(["VP8 ", "VP8L", "VP8X", "ALPH", "ANIM", "ANMF"]);

  const onlyAllowedChunks = (start: number, end: number): boolean => {
    let offset = start;

    while (offset + 8 <= end) {
      const type = data.toString("latin1", offset, offset + 4);
      const size = data.readUInt32LE(offset + 4);
      const next = offset + 8 + size + (size % 2);

      if (!allowed.has(type) || next > end) return false;
      // A frame has a 16 byte header, followed by chunks of its own.
      if (type === "ANMF" && !onlyAllowedChunks(offset + 24, offset + 8 + size)) {
        return false;
      }

      offset = next;
    }

    return offset === end;
  };

  return data.readUInt32LE(4) + 8 === data.length && onlyAllowedChunks(12, data.length);
}

// Kept on globalThis: every route bundle must share the same limits.
const state = ((globalThis as { imageUploads?: { admitted: number; last: Promise<unknown> } })
  .imageUploads ??= { admitted: 0, last: Promise.resolve() });

/**
 * Claims a place for one upload, to be taken before its body is read. Returns
 * the function that gives the place back, or null when there is none.
 */
export function admitImageUpload(): (() => void) | null {
  if (state.admitted >= MAX_ADMITTED_UPLOADS) {
    return null;
  }

  state.admitted += 1;
  let released = false;

  return () => {
    if (!released) {
      released = true;
      state.admitted -= 1;
    }
  };
}

/** Runs one piece of work at a time, in the order asked. */
function inTurn<T>(work: () => Promise<T>): Promise<T> {
  const result = state.last.then(work, work);
  state.last = result.catch(() => {});

  return result;
}

async function convert(input: Buffer, purpose: ImagePurpose, format: string) {
  const { maxEdge, quality, smartSubsample } = IMAGE_PROFILES[purpose];
  const options = {
    limitInputPixels: MAX_IMAGE_PIXELS,
    failOn: "truncated",
  } as const;

  const metadata = await sharp(input, options).metadata();
  const frames = metadata.pages ?? 1;

  if (metadata.format !== format || !metadata.width || !metadata.height) {
    throw new ImageUploadError("invalid");
  }

  const maxPixels = format === "heif" ? MAX_AVIF_PIXELS : MAX_IMAGE_PIXELS;

  if (metadata.width * metadata.height > maxPixels) {
    throw new ImageUploadError("too-many-pixels");
  }

  const animated = frames > 1 && (format === "gif" || format === "webp");

  if (animated) {
    if (frames > MAX_ANIMATION_FRAMES) {
      throw new ImageUploadError("too-many-frames");
    }

    // For an animation, `height` is that of one frame.
    if (metadata.width * metadata.height * frames > MAX_ANIMATION_PIXELS) {
      throw new ImageUploadError("too-many-pixels");
    }
  }

  const image = sharp(input, { ...options, animated });

  // Applies the EXIF orientation. Animations carry none and cannot be rotated.
  if (!animated) {
    image.autoOrient();
  }

  // Sharp converts to sRGB and drops all metadata unless asked to keep it.
  image
    .resize({
      width: maxEdge,
      height: maxEdge,
      fit: "inside",
      withoutEnlargement: true,
    })
    .timeout({ seconds: TIMEOUT_SECONDS });

  const encode = (webp: WebpOptions) =>
    image.clone().webp({ effort: 4, ...webp }).toBuffer({ resolveWithObject: true });

  let output = await encode({ quality, smartSubsample });

  // Drawings saved without loss are often smaller that way, and stay exact.
  if (purpose === "floor-plan" && (format === "png" || format === "gif")) {
    const lossless = await encode({ lossless: true });

    if (lossless.data.length < output.data.length) {
      output = lossless;
    }
  }

  // Encoding above has decoded every pixel, so a kept original is known good.
  if (
    format === "webp" &&
    metadata.width <= maxEdge &&
    metadata.height <= maxEdge &&
    output.data.length > input.length * (1 - MIN_SAVING) &&
    isPlainWebp(input)
  ) {
    return { data: input, width: metadata.width, height: metadata.height };
  }

  const { data, info } = output;

  return { data, width: info.width, height: info.pageHeight ?? info.height };
}

/** Throws ImageUploadError when the input is not an acceptable image. */
export async function optimizeImage(input: Buffer, purpose: ImagePurpose) {
  if (input.length > MAX_IMAGE_SIZE_BYTES) {
    throw new ImageUploadError("too-large");
  }

  const format = sniffFormat(input);

  if (!format) {
    throw new ImageUploadError("invalid");
  }

  return inTurn(async () => {
    try {
      return await convert(input, purpose, format);
    } catch (error) {
      if (error instanceof ImageUploadError) {
        throw error;
      }

      const tooBig = error instanceof Error && /pixel limit/i.test(error.message);

      throw new ImageUploadError(tooBig ? "too-many-pixels" : "invalid", error);
    }
  });
}
