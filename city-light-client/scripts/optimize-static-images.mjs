/**
 * Optimizes the images committed under public/. Admin uploads are never read.
 *
 *   npm run images:optimize              list what would change
 *   npm run images:optimize -- --apply   write, update references, remove originals
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const clientDir = fileURLToPath(new URL("..", import.meta.url));
const repoDir = path.resolve(clientDir, "..");
const publicDir = path.join(clientDir, "public");
const apply = process.argv.includes("--apply");

/** Admin upload folders, and assets that must stay exactly as they are. */
const SKIP = /^(images\/property|images\/reviews|brochures|images\/logo)\//;
/** Social preview images. Some link scrapers do not read WebP. */
const KEEP_FORMAT = /(^|\/)(hero-residence\.jpg$|(og|opengraph|social)[-_.])/i;

/** Widest each image needs to be, about twice its largest CSS width. First match wins. */
const MAX_WIDTHS = [
  [/^images\/about\/employees\//, 900],
  [/^images\/about\//, 1200],
  // fahim and hassan also fill the 700px editorial sections.
  [/^images\/testimonials\/(project|testimonial paeg|fahim\.|hassan\.)/, 2400],
  [/^images\/testimonials\//, 480],
  [/^images\/construction-status\/pallabi\./, 600],
  [/^images\/hero-residence\./, 1600],
  [/./, 2400],
];

const QUALITY = 82;
/** Smallest saving worth a change. */
const MIN_SAVING = 0.1;
const MIN_BYTES = 4096;
/** Re-encoding a WebP at the same size loses detail, so it must save much more. */
const MIN_SAVING_SAME_SIZE = 0.3;

async function plan(file) {
  const source = path.join(publicDir, file);
  const extension = path.extname(file).toLowerCase();
  const input = await readFile(source);
  const { width, pages = 1 } = await sharp(input).metadata();
  if (pages > 1) return null;

  const maxWidth = MAX_WIDTHS.find(([pattern]) => pattern.test(file))[1];
  const resize = width > maxWidth;
  const format = KEEP_FORMAT.test(file) ? extension : ".webp";
  // A JPEG that keeps its format is only worth re-encoding when it shrinks.
  if (format !== ".webp" && !resize) return null;

  let image = sharp(input).rotate();
  if (resize) image = image.resize({ width: maxWidth });
  image =
    format === ".webp"
      ? image.webp({ quality: QUALITY, effort: 6, smartSubsample: true })
      : format === ".png"
        ? image.png({ compressionLevel: 9 })
        : image.jpeg({ quality: QUALITY, mozjpeg: true });

  const { data, info } = await image.toBuffer({ resolveWithObject: true });
  const needed = extension === ".webp" && !resize ? MIN_SAVING_SAME_SIZE : MIN_SAVING;
  if (data.length > input.length * (1 - needed) || input.length - data.length < MIN_BYTES) return null;

  return {
    file,
    target: file.slice(0, -extension.length) + format,
    before: input.length,
    data,
    size: `${info.width}x${info.height}`,
  };
}

/** Source files that may mention an image. */
function sourceFiles() {
  return execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], {
    cwd: repoDir,
    encoding: "utf8",
  })
    .split("\0")
    .filter((name) => /\.(tsx?|jsx?|mjs|css|json|html|webmanifest)$/.test(name))
    .filter((name) => !/^city-light-client\/public\/|\/generated\/|package-lock\.json$/.test(name))
    .map((name) => path.join(repoDir, name))
    .filter((name) => existsSync(name));
}

/** A renamed image needs its literal URL, plain or percent-encoded, rewritten. */
async function updateReferences({ file, target }) {
  const forms = [
    [`/${file}`, `/${target}`],
    [encodeURI(`/${file}`), encodeURI(`/${target}`)],
  ];
  const found = [];

  for (const source of sourceFiles()) {
    const text = await readFile(source, "utf8");
    const next = forms.reduce((result, [from, to]) => result.replaceAll(from, to), text);
    if (next === text) continue;
    found.push(path.relative(repoDir, source));
    if (apply) await writeFile(source, next);
  }

  return found;
}

const files = (await readdir(publicDir, { recursive: true }))
  .map((name) => name.split(path.sep).join("/"))
  .filter((name) => /\.(jpe?g|png|webp)$/i.test(name) && !SKIP.test(name))
  .sort();
const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;
let before = 0;
let after = 0;
let changed = 0;

for (const file of files) {
  const result = await plan(file);
  if (!result) continue;

  const { target, data } = result;
  const renamed = target !== file;
  let references = [];

  if (renamed) {
    if (existsSync(path.join(publicDir, target))) {
      console.log(`SKIP ${file}: ${target} already exists`);
      continue;
    }
    references = await updateReferences(result);
    // Without a literal reference the URL may be built in code or stored in data.
    if (references.length === 0) {
      console.log(`SKIP ${file}: no reference found, so it was not renamed`);
      continue;
    }
  }

  if (apply) {
    await writeFile(path.join(publicDir, target), data);
    if (renamed) await unlink(path.join(publicDir, file));
  }

  changed += 1;
  before += result.before;
  after += data.length;
  console.log(
    `${file}${renamed ? ` -> ${path.basename(target)}` : ""}  ${kb(result.before)} -> ${kb(data.length)}  ${result.size}`,
  );
  for (const reference of references) console.log(`    reference: ${reference}`);
}

console.log(`\n${changed} of ${files.length} images: ${kb(before)} -> ${kb(after)}, saving ${kb(before - after)}`);
if (!apply) console.log("Dry run: nothing was changed. Add --apply to write the changes.");
