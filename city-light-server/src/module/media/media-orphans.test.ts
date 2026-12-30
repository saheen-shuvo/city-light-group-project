import assert from "node:assert/strict";
import { mkdir, mkdtemp, readdir, rm, symlink, utimes, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { cleanUpOrphans } from "./media-orphans";

describe("orphaned media", () => {
  let base: string;
  let root: string;

  const add = async (file: string, ageDays = 30, at = root) => {
    const full = path.join(at, file);
    const time = new Date(Date.now() - ageDays * 24 * 60 * 60 * 1000);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, "x");
    await utimes(full, time, time);
  };
  const exists = async (file: string) =>
    readdir(path.dirname(path.join(base, file))).then(
      (names) => names.includes(path.basename(file)),
      () => false,
    );
  const run = (references: string[], options: object = {}) =>
    cleanUpOrphans({ root, readReferences: async () => references, ...options });
  const orphansOf = async (references: string[]) =>
    (await run(references)).orphans.map((file) => file.path).sort();

  beforeEach(async () => {
    base = await mkdtemp(path.join(tmpdir(), "media-"));
    root = path.join(base, "root");
    await add("images/property/kept.webp");
  });
  afterEach(() => rm(base, { recursive: true, force: true }));

  it("keeps a file that any record shares, however it is written", async () => {
    await add("images/property/shared.webp");
    await add("images/reviews/full-url.webp");
    await add("brochures/property/in-text.pdf");
    await add("images/property/encoded.webp");

    assert.deepEqual(
      await orphansOf([
        "{/images/property/kept.webp}",
        "/images/property/shared.webp",
        "https://example.com/images/reviews/full-url.webp?v=1",
        "See the brochure (/brochures/property/in-text.pdf).",
        "/_next/image?url=%2Fimages%2Fproperty%2Fencoded.webp&w=640",
      ]),
      [],
    );
  });

  it("lists a replaced file and changes nothing in a dry run", async () => {
    await add("images/property/old.webp");
    const report = await run(["/images/property/kept.webp"]);

    assert.deepEqual(report.orphans.map((file) => file.path), ["images/property/old.webp"]);
    assert.equal(report.moved.length, 0);
    assert.ok(await exists("root/images/property/old.webp"));
  });

  it("leaves new uploads alone, such as those of a form not saved yet", async () => {
    await add("images/property/fresh.webp", 2);
    const report = await run(["/images/property/kept.webp"], { apply: true });

    assert.equal(report.tooNew, 1);
    assert.ok(await exists("root/images/property/fresh.webp"));
    await assert.rejects(run([], { minAgeDays: 0 }), /minimum age/);
  });

  it("moves orphans to the trash when asked, keeping referenced files", async () => {
    await add("images/property/old.webp");
    const report = await run(["/images/property/kept.webp"], { apply: true });

    assert.deepEqual(report.moved, ["images/property/old.webp"]);
    assert.ok(!(await exists("root/images/property/old.webp")));
    assert.ok(await exists("root/images/property/kept.webp"));
    assert.ok(await exists(path.relative(base, path.join(report.trash!, "images/property/old.webp"))));
  });

  it("keeps a file that is saved between the scan and the move", async () => {
    await add("images/property/undone.webp");
    let reads = 0;
    const report = await cleanUpOrphans({
      root,
      apply: true,
      readReferences: async () =>
        ++reads === 1
          ? ["/images/property/kept.webp"]
          : ["/images/property/kept.webp", "/images/property/undone.webp"],
    });

    assert.deepEqual(report.moved, []);
    assert.ok(await exists("root/images/property/undone.webp"));
  });

  it("refuses to move anything when the database does not match the folder", async () => {
    await add("images/property/old.webp");

    await assert.rejects(run([], { apply: true }), /Nothing in the database/);
    await assert.rejects(
      run(["/images/property/kept.webp", "/images/property/elsewhere.webp"], { apply: true }),
      /not in this folder/,
    );
    assert.ok(await exists("root/images/property/old.webp"));
  });

  it("changes nothing when the database cannot be read", async () => {
    await add("images/property/old.webp");

    await assert.rejects(
      cleanUpOrphans({ root, apply: true, readReferences: () => Promise.reject(new Error("down")) }),
      /down/,
    );
    assert.ok(await exists("root/images/property/old.webp"));
  });

  it("never reaches outside the managed folders", async () => {
    await add("images/banner/static.webp");
    await add("outside.webp");
    await add("secret.webp", 30, path.join(base, "elsewhere"));
    await add("images/property/.hidden.webp");
    await add("images/property/notes.txt");
    await symlink(path.join(base, "elsewhere/secret.webp"), path.join(root, "images/property/link.webp"));
    await symlink(path.join(base, "elsewhere"), path.join(root, "images/reviews"));

    assert.deepEqual(await orphansOf(["/images/property/kept.webp", "../../etc/passwd"]), []);
    assert.ok(await exists("elsewhere/secret.webp"));
  });
});
