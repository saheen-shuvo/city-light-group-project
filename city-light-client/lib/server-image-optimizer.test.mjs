import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import sharp from "sharp";

// `server-only` is resolved by Next.js, not installed as a package.
registerHooks({
  resolve: (specifier, context, next) =>
    specifier === "server-only"
      ? { url: "data:text/javascript,", shortCircuit: true }
      : next(specifier, context),
});

const {
  optimizeImage,
  admitImageUpload,
  ImageUploadError,
  MAX_ADMITTED_UPLOADS,
  MAX_ANIMATION_FRAMES,
  MAX_IMAGE_SIZE_BYTES,
} = await import("./server-image-optimizer.ts");

const canvas = (width, height, channels = 3, alpha = 1) =>
  sharp({
    create: { width, height, channels, background: { r: 40, g: 90, b: 160, alpha } },
  });

const refused = (problem) => (error) =>
  error instanceof ImageUploadError && error.problem === problem;

test("each profile caps the longest side and keeps the aspect ratio", async () => {
  const input = await canvas(4000, 2000).jpeg().toBuffer();

  for (const [purpose, width] of [["property", 2560], ["floor-plan", 3200], ["review", 1600]]) {
    const { data } = await optimizeImage(input, purpose);
    const meta = await sharp(data).metadata();

    assert.deepEqual([meta.format, meta.width, meta.height], ["webp", width, width / 2]);
  }
});

test("accepts every supported format and never upscales", async () => {
  for (const format of ["jpeg", "png", "webp", "gif", "avif"]) {
    const input = await canvas(300, 200).toFormat(format).toBuffer();
    const { data, width, height } = await optimizeImage(input, "property");

    assert.equal((await sharp(data).metadata()).format, "webp", format);
    assert.deepEqual([width, height], [300, 200], format);
  }
});

test("applies EXIF orientation and strips metadata", async () => {
  const input = await canvas(600, 300)
    .jpeg()
    .withExif({ IFD0: { Copyright: "secret owner" }, IFD3: { GPSLatitudeRef: "N" } })
    .withMetadata({ orientation: 6 })
    .toBuffer();
  const { data } = await optimizeImage(input, "property");
  const meta = await sharp(data).metadata();

  assert.deepEqual([meta.width, meta.height], [300, 600]);
  assert.equal(meta.exif, undefined);
  assert.equal(meta.xmp, undefined);
  assert.equal(meta.orientation, undefined);
});

test("preserves transparency", async () => {
  const input = await canvas(100, 100, 4, 0.5).png().toBuffer();
  const { data } = await optimizeImage(input, "floor-plan");
  const { data: pixels, info } = await sharp(data).raw().toBuffer({ resolveWithObject: true });

  assert.equal(info.channels, 4);
  assert.ok(Math.abs(pixels[3] - 128) <= 2);
});

test("keeps the frames of an animation", async () => {
  const frames = await Promise.all(
    ["#f00", "#00f"].map((background) =>
      sharp({ create: { width: 90, height: 60, channels: 3, background } }).png().toBuffer(),
    ),
  );
  const input = await sharp(frames, { join: { animated: true } }).gif().toBuffer();
  const { data, width, height } = await optimizeImage(input, "property");

  assert.equal((await sharp(data).metadata()).pages, 2);
  assert.deepEqual([width, height], [90, 60]);
});

test("refuses files that are not supported images", async () => {
  const jpeg = await canvas(400, 400).jpeg().toBuffer();
  const inputs = {
    empty: Buffer.alloc(0),
    text: Buffer.from("definitely not an image"),
    pdf: Buffer.from("%PDF-1.4\n%%EOF\n"),
    svg: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>'),
    tiff: await canvas(20, 20).tiff().toBuffer(),
    truncated: jpeg.subarray(0, jpeg.length / 2),
    "forged header": Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(100)]),
  };

  for (const [name, input] of Object.entries(inputs)) {
    await assert.rejects(optimizeImage(input, "property"), refused("invalid"), name);
  }
});

test("refuses oversized files and dimensions", async () => {
  await assert.rejects(
    optimizeImage(Buffer.alloc(MAX_IMAGE_SIZE_BYTES + 1), "property"),
    refused("too-large"),
  );

  // Small on disk, 81 megapixels once decoded.
  const bomb = await canvas(9000, 9000).png().toBuffer();

  await assert.rejects(optimizeImage(bomb, "property"), refused("too-many-pixels"));

  const avif = await canvas(6000, 6000).avif({ effort: 0 }).toBuffer();

  await assert.rejects(optimizeImage(avif, "property"), refused("too-many-pixels"));
});

// Noise, so that a high quality original is far from what re-encoding gives.
const noise = (width, height) =>
  sharp({
    create: {
      width,
      height,
      channels: 3,
      background: "#888",
      noise: { type: "gaussian", mean: 128, sigma: 40 },
    },
  });

const animation = async (count, width, height) => {
  const frames = await Promise.all(
    Array.from({ length: count }, (_, i) =>
      canvas(width, height)
        .composite([{ input: { create: { width: 1, height: 1, channels: 3, background: "#fff" } }, left: i % width, top: 0 }])
        .png()
        .toBuffer(),
    ),
  );

  return sharp(frames, { join: { animated: true } }).gif().toBuffer();
};

const chunk = (type, body) => {
  const header = Buffer.alloc(8);
  header.write(type, "latin1");
  header.writeUInt32LE(body.length, 4);

  return Buffer.concat([header, body, Buffer.alloc(body.length % 2)]);
};

const withChunk = (webp, extra) => {
  const data = Buffer.concat([webp, extra]);
  data.writeUInt32LE(data.length - 8, 4);

  return data;
};

test("keeps an already optimized WebP byte for byte", async () => {
  const input = await noise(800, 600).webp({ quality: 60 }).toBuffer();

  for (const purpose of ["property", "floor-plan", "review"]) {
    assert.ok((await optimizeImage(input, purpose)).data.equals(input), purpose);
  }
});

test("re-encodes a WebP when that saves a worthwhile amount", async () => {
  const input = await noise(800, 600).webp({ quality: 100 }).toBuffer();
  const { data } = await optimizeImage(input, "property");

  assert.ok(data.length < input.length * 0.9);
});

test("never keeps a WebP that needs resizing or cleaning", async () => {
  const small = () => noise(800, 600).webp({ quality: 40 });
  const clean = await small().toBuffer();
  const inputs = {
    "too wide": await noise(1700, 100).webp({ quality: 40 }).toBuffer(),
    exif: await small().withExif({ IFD0: { Copyright: "secret" } }).toBuffer(),
    rotated: await small().withMetadata({ orientation: 6 }).toBuffer(),
    "colour profile": await small().withIccProfile("p3").toBuffer(),
    "unknown chunk": withChunk(clean, chunk("JUNK", Buffer.from("hidden"))),
    "trailing bytes": Buffer.concat([clean, Buffer.from("<script>")]),
  };

  for (const [name, input] of Object.entries(inputs)) {
    const { data, width } = await optimizeImage(input, "review");

    assert.ok(!data.equals(input), name);
    assert.ok(width <= 1600, name);
    assert.ok(!data.includes("secret") && !data.includes("hidden") && !data.includes("<script>"), name);
  }
});

test("stores a line drawing without loss", async () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="900" height="600" fill="#fff"/><path d="M50 50H850V550H50Z M450 50V550" fill="none" stroke="#c00" stroke-width="2"/></svg>';
  const input = await sharp(Buffer.from(svg)).png().toBuffer();
  const { data } = await optimizeImage(input, "floor-plan");
  const pixels = (image) => sharp(image).removeAlpha().raw().toBuffer();

  assert.ok((await pixels(data)).equals(await pixels(input)));
});

test("limits the frames and total pixels of an animation", async () => {
  await assert.rejects(
    optimizeImage(await animation(MAX_ANIMATION_FRAMES + 1, 200, 2), "property"),
    refused("too-many-frames"),
  );
  // 40 frames of one megapixel.
  await assert.rejects(
    optimizeImage(await animation(40, 1000, 1000), "property"),
    refused("too-many-pixels"),
  );
});

test("admits a fixed number of uploads until places are released", () => {
  const releases = Array.from({ length: MAX_ADMITTED_UPLOADS }, admitImageUpload);

  assert.ok(releases.every(Boolean));
  assert.equal(admitImageUpload(), null);

  releases[0]();
  releases[0](); // Releasing twice frees one place only.
  const again = admitImageUpload();

  assert.ok(again);
  assert.equal(admitImageUpload(), null);
  [again, ...releases].forEach((release) => release());
});

test("a failed upload does not block the next", async () => {
  const good = await canvas(600, 400).jpeg().toBuffer();
  const results = await Promise.allSettled([
    optimizeImage(good.subarray(0, 200), "review"),
    optimizeImage(good, "review"),
  ]);

  assert.deepEqual(results.map((result) => result.status), ["rejected", "fulfilled"]);
});
