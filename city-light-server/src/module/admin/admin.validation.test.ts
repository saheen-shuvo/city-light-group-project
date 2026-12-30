import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CreateLocationZodSchema,
  CreatePropertyZodSchema,
  UpdatePropertyZodSchema,
} from "./admin.validation";

const base = {
  title: "Beverly Heights",
  description: "A premium residential project.",
  type: "RESIDENTIAL",
  categoryId: "f6e0db1f-e5d1-4fef-a7b2-9ae7ec4e76ce",
  locationId: "f6e0db1f-e5d1-4fef-a7b2-9ae7ec4e76ce",
};

const update = (data: unknown) => UpdatePropertyZodSchema.safeParse(data).success;

describe("location validation", () => {
  it("trims values and stores blank optional ones as null", () => {
    assert.deepEqual(
      CreateLocationZodSchema.parse({ name: " Bashundhara R/A ", area: " ", city: "Dhaka" }),
      { name: "Bashundhara R/A", area: null, city: "Dhaka" },
    );
  });

  it("requires a name", () => {
    assert.equal(CreateLocationZodSchema.safeParse({ city: "Dhaka" }).success, false);
    assert.equal(CreateLocationZodSchema.safeParse({ name: "  " }).success, false);
  });
});

describe("property media and detail validation", () => {
  it("keeps the detail fields on create", () => {
    const details = {
      floorPlans: ["/images/property/plan.webp"],
      videoUrl: "https://youtu.be/9KOmcAZHNKg",
      brochureUrl: "/brochures/property/1-a.pdf",
      latitude: 23.8359,
      longitude: 90.3766,
      launchDate: "2024-06-01",
    };
    const result = CreatePropertyZodSchema.parse({ ...base, ...details });

    for (const [key, value] of Object.entries(details)) {
      assert.deepEqual(result[key as keyof typeof result], value);
    }
  });

  it("still accepts a property without any of them", () => {
    assert.equal(CreatePropertyZodSchema.safeParse(base).success, true);
  });

  it("accepts the usual YouTube link shapes and nothing else", () => {
    for (const videoUrl of [
      "https://www.youtube.com/watch?v=9KOmcAZHNKg",
      "https://www.youtube.com/watch?app=desktop&v=9KOmcAZHNKg&t=5s",
      "https://youtu.be/9KOmcAZHNKg?si=abc",
      "https://www.youtube.com/embed/9KOmcAZHNKg",
      "https://youtube.com/shorts/9KOmcAZHNKg",
    ]) {
      assert.equal(update({ videoUrl }), true, videoUrl);
    }

    for (const videoUrl of [
      "https://vimeo.com/12345",
      "https://evil.example/watch?v=9KOmcAZHNKg",
      "https://youtube.com.evil.example/watch?v=9KOmcAZHNKg",
      "javascript:alert(1)",
    ]) {
      assert.equal(update({ videoUrl }), false, videoUrl);
    }
  });

  it("rejects unsafe brochure links", () => {
    assert.equal(update({ brochureUrl: "https://example.com/a.pdf" }), true);
    assert.equal(update({ brochureUrl: "javascript:alert(1)" }), false);
    assert.equal(update({ brochureUrl: "/brochures/property/../../x.pdf" }), false);
  });

  it("clears optional values with an empty string", () => {
    const result = UpdatePropertyZodSchema.parse({ videoUrl: "", brochureUrl: " " });
    assert.deepEqual(result, { videoUrl: null, brochureUrl: null });
  });

  it("requires both coordinates, within range", () => {
    assert.equal(update({ latitude: 0, longitude: 0 }), true);
    assert.equal(update({ latitude: null, longitude: null }), true);
    assert.equal(update({ latitude: 23.8 }), false);
    assert.equal(update({ latitude: 91, longitude: 90 }), false);
  });

  it("rejects empty updates", () => {
    assert.equal(update({}), false);
  });
});

describe("media URL validation", () => {
  it("accepts uploads, site images and web links", () => {
    const urls = [
      "/images/property/1798523735214-2ef0c351788cd53f.webp",
      "/images/banner/building-1.webp",
      "/images/about/MD SHOFIQUL ISLAM.webp",
      "https://example.com/photo.jpg?size=large",
    ];

    assert.ok(update({ images: urls, floorPlans: urls }));
  });

  it("refuses other schemes and paths that climb out", () => {
    for (const url of [
      "javascript:alert(1)",
      "data:text/html,x",
      "//example.com/a.jpg",
      "/images/property/../../secret",
      "/images/property/%2e%2e/secret",
      "/images\\property\\a.jpg",
      "images/property/a.jpg",
      `/images/${"a".repeat(2050)}`,
    ]) {
      assert.equal(update({ images: [url] }), false, url);
      assert.equal(update({ floorPlans: [url] }), false, url);
    }
  });
});
