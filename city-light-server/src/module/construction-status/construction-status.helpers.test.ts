import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CONSTRUCTION_STAGE_COUNT } from "./construction-status.constants";
import {
  buildStageViews,
  clampStageProgress,
  deriveStageStatus,
  normalizeStageProgress,
  summarizeStages,
} from "./construction-status.helpers";

describe("construction status helpers", () => {
  it("clamps and derives stage status from progress", () => {
    assert.equal(clampStageProgress(120), 100);
    assert.equal(clampStageProgress(-5), 0);
    assert.equal(clampStageProgress(49.6), 50);
    assert.equal(deriveStageStatus(100), "completed");
    assert.equal(deriveStageStatus(40), "in-progress");
    assert.equal(deriveStageStatus(0), "pending");
  });

  it("builds the complete ordered checklist with missing stages pending", () => {
    const stages = buildStageViews([
      { stageId: 1, progress: 100 },
      { stageId: 2, progress: 60 },
    ]);

    assert.equal(stages.length, CONSTRUCTION_STAGE_COUNT);
    assert.deepEqual(
      stages.slice(0, 3).map(({ stageId, status, progress }) => ({
        stageId,
        status,
        progress,
      })),
      [
        { stageId: 1, status: "completed", progress: 100 },
        { stageId: 2, status: "in-progress", progress: 60 },
        { stageId: 3, status: "pending", progress: 0 },
      ],
    );
  });

  it("keeps only valid non-zero rows when normalizing stored stages", () => {
    const normalized = normalizeStageProgress([
      { stageId: 1, progress: 100 },
      { stageId: 2, progress: 0 },
      { stageId: 3, progress: 55 },
      { stageId: 3, progress: 75 },
    ]);

    assert.deepEqual(normalized, [
      { stageId: 1, progress: 100 },
      { stageId: 3, progress: 75 },
    ]);
  });

  it("summarizes completed, active and pending stages", () => {
    const summary = summarizeStages(
      buildStageViews([
        { stageId: 1, progress: 100 },
        { stageId: 2, progress: 100 },
        { stageId: 3, progress: 50 },
      ]),
    );

    assert.equal(summary.total, CONSTRUCTION_STAGE_COUNT);
    assert.equal(summary.completed, 2);
    assert.equal(summary.inProgress, 1);
    assert.equal(summary.pending, CONSTRUCTION_STAGE_COUNT - 3);
    assert.equal(summary.progress, Math.round(250 / CONSTRUCTION_STAGE_COUNT));
    assert.equal(summary.activeStage?.stageId, 3);
    assert.equal(summary.activeStage?.progress, 50);
    assert.equal(summary.nextStage?.stageId, 4);
  });

  it("reports a completed checklist with no active or next stage", () => {
    const summary = summarizeStages(
      buildStageViews([{ stageId: 28, progress: 0 }].map((stage) => stage)),
    );

    assert.equal(summary.progress, 0);
    assert.equal(summary.activeStage, null);
    assert.equal(summary.nextStage?.stageId, 1);

    const completed = summarizeStages(
      buildStageViews(
        Array.from({ length: CONSTRUCTION_STAGE_COUNT }, (_, index) => ({
          stageId: index + 1,
          progress: 100,
        })),
      ),
    );

    assert.equal(completed.progress, 100);
    assert.equal(completed.completed, CONSTRUCTION_STAGE_COUNT);
    assert.equal(completed.activeStage, null);
    assert.equal(completed.nextStage, null);
  });
});
