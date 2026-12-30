import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { deflateSync } from "node:zlib";

// `server-only` is resolved by Next.js, not installed as a package.
registerHooks({
  resolve: (specifier, context, next) =>
    specifier === "server-only"
      ? { url: "data:text/javascript,", shortCircuit: true }
      : next(specifier, context),
});

const { findPdfProblem, MAX_PDF_SIZE_BYTES } = await import("./server-pdf-check.ts");

/** A small PDF with the given objects and trailer entries. */
function pdf(objects = [], trailer = "") {
  const body = Buffer.concat(
    [
      "%PDF-1.7\n",
      "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
      "2 0 obj\n<< /Type /Pages /Count 0 /Kids [] >>\nendobj\n",
      ...objects,
    ].map((part) => Buffer.from(part)),
  );
  const end = `trailer\n<< /Root 1 0 R ${trailer}>>\nstartxref\n9\n%%EOF\n`;

  return Buffer.concat([body, Buffer.from(end)]);
}

const stream = (dictionary, data) =>
  Buffer.concat([
    Buffer.from(`4 0 obj\n<< ${dictionary} /Length ${data.length} >>\nstream\n`),
    data,
    Buffer.from("\nendstream\nendobj\n"),
  ]);

const objectStream = (content, filter = "/Filter /FlateDecode") =>
  stream(`/Type /ObjStm /N 1 /First 4 ${filter}`, deflateSync(content));

const action = (entry) => `3 0 obj\n<< /Type /Action ${entry} >>\nendobj\n`;

test("accepts ordinary PDFs, including links and compressed objects", () => {
  assert.equal(findPdfProblem(pdf()), null);
  assert.equal(findPdfProblem(pdf([action("/S /URI /URI (https://example.com)")])), null);
  assert.equal(findPdfProblem(pdf([objectStream("5 0 << /Type /Page >>")])), null);
  // Bytes in image data that happen to read like a feature.
  assert.equal(findPdfProblem(pdf([stream("/Subtype /Image", Buffer.from("x /JS /Launch x"))])), null);
});

test("accepts the brochures already uploaded", () => {
  const folder = new URL("../public/brochures/property/", import.meta.url);

  for (const name of readdirSync(folder).filter((file) => file.endsWith(".pdf"))) {
    assert.equal(findPdfProblem(readFileSync(new URL(name, folder))), null, name);
  }
});

test("refuses files that are not whole PDFs", () => {
  const good = pdf();
  const inputs = {
    empty: Buffer.alloc(0),
    "signature only": Buffer.from("%PDF-1.7\nhello"),
    "not a pdf": Buffer.from("<html></html>"),
    "junk before the header": Buffer.concat([Buffer.from("GIF89a"), good]),
    truncated: good.subarray(0, good.length - 30),
    "bad xref offset": Buffer.from(good.toString().replace("startxref\n9", "startxref\n999999")),
    "no objects": Buffer.from("%PDF-1.7\nstartxref\n0\n%%EOF"),
    "unclosed stream": pdf(["4 0 obj\n<< /Length 1 >>\nstream\nx\n"]),
    "broken object stream": pdf([stream("/Type /ObjStm /Filter /FlateDecode", Buffer.from("junk"))]),
    "unreadable object stream": pdf([objectStream("x", "/Filter /LZWDecode")]),
  };

  for (const [name, input] of Object.entries(inputs)) {
    assert.equal(findPdfProblem(input), "invalid", name);
  }
});

test("refuses active content, however it is written", () => {
  const inputs = {
    javascript: pdf([action("/S /JavaScript /JS (app.alert(1))")]),
    "escaped name": pdf([action("/S /J#61vaScript /J#53 (x)")]),
    launch: pdf([action("/S /Launch /F (cmd.exe)")]),
    attachment: pdf(["3 0 obj\n<< /Type /EmbeddedFile >>\nendobj\n"]),
    "form submit": pdf([action("/S /SubmitForm /F (https://example.com)")]),
    "inside an object stream": pdf([objectStream("5 0 << /S /JavaScript /JS (x) >>")]),
  };

  for (const [name, input] of Object.entries(inputs)) {
    assert.equal(findPdfProblem(input), "active-content", name);
  }
});

test("refuses encrypted, oversized and over-expanding files", () => {
  assert.equal(findPdfProblem(pdf([], "/Encrypt 9 0 R ")), "encrypted");
  assert.equal(findPdfProblem(Buffer.alloc(MAX_PDF_SIZE_BYTES + 1)), "too-large");
  assert.equal(findPdfProblem(pdf([objectStream(Buffer.alloc(60 * 1024 * 1024))])), "invalid");
});
