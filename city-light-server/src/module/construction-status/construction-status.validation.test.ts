import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ConstructionPhase } from "../../../prisma/generated/prisma/enums";
import {
  CreateConstructionStatusZodSchema,
  UpdateConstructionStatusZodSchema,
} from "./construction-status.validation";

const propertyId = "d7a5c6ef-6e5e-4ae3-b696-3775f048e3d5";

describe("construction status validation", () => {
  it("defaults phase and normalizes an empty summary", () => {
    const result = CreateConstructionStatusZodSchema.parse({
      propertyId,
      summary: "   ",
      stages: [{ stageId: 1, progress: 100 }],
    });

    assert.equal(result.phase, ConstructionPhase.ONGOING);
    assert.equal(result.summary, null);
    assert.deepEqual(result.stages, [{ stageId: 1, progress: 100 }]);
  });

  it("rejects duplicate stages, out-of-range progress, and unknown fields", () => {
    const invalidPayloads = [
      {
        propertyId,
        stages: [
          { stageId: 1, progress: 50 },
          { stageId: 1, progress: 100 },
        ],
      },
      { propertyId, stages: [{ stageId: 29, progress: 50 }] },
      { propertyId, stages: [{ stageId: 1, progress: 101 }] },
      { propertyId, phase: "PAUSED" },
      { propertyId, isPublished: true, unexpected: "value" },
      { propertyId: "not-a-uuid" },
    ];

    for (const payload of invalidPayloads) {
      assert.equal(CreateConstructionStatusZodSchema.safeParse(payload).success, false);
    }
  });

  it("requires at least one field for updates", () => {
    assert.equal(UpdateConstructionStatusZodSchema.safeParse({}).success, false);
    assert.equal(UpdateConstructionStatusZodSchema.safeParse({ isPublished: false }).success, true);
    assert.equal(UpdateConstructionStatusZodSchema.safeParse({ summary: "" }).success, true);
  });
});
