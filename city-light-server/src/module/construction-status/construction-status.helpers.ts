import { CONSTRUCTION_STAGES } from "./construction-status.constants";
import type {
  TConstructionStageProgressInput,
  TConstructionStageStatus,
  TConstructionStageView,
  TConstructionSummary,
} from "./construction-status.interface";

const PROGRESS_MIN = 0;
const PROGRESS_MAX = 100;

export const clampStageProgress = (progress: number) =>
  Math.min(PROGRESS_MAX, Math.max(PROGRESS_MIN, Math.round(progress)));

export const deriveStageStatus = (progress: number): TConstructionStageStatus => {
  const normalized = clampStageProgress(progress);

  if (normalized >= PROGRESS_MAX) {
    return "completed";
  }

  if (normalized > PROGRESS_MIN) {
    return "in-progress";
  }

  return "pending";
};

/**
 * Expands stored progress rows into the complete ordered 28-stage checklist.
 * Missing stages are treated as not started.
 */
export const buildStageViews = (
  stages: Iterable<TConstructionStageProgressInput>,
): TConstructionStageView[] => {
  const progressByStage = new Map<number, number>();

  for (const stage of stages) {
    progressByStage.set(stage.stageId, clampStageProgress(stage.progress));
  }

  return CONSTRUCTION_STAGES.map((stage) => {
    const progress = progressByStage.get(stage.id) ?? PROGRESS_MIN;

    return {
      stageId: stage.id,
      name: stage.name,
      status: deriveStageStatus(progress),
      progress,
    };
  });
};

/** Keeps only valid non-zero rows so the database stores meaningful progress. */
export const normalizeStageProgress = (
  stages: TConstructionStageProgressInput[] | undefined,
): TConstructionStageProgressInput[] => {
  if (!stages?.length) {
    return [];
  }

  const progressByStage = new Map<number, number>();

  for (const stage of stages) {
    progressByStage.set(stage.stageId, clampStageProgress(stage.progress));
  }

  return CONSTRUCTION_STAGES.flatMap((stage) => {
    const progress = progressByStage.get(stage.id) ?? PROGRESS_MIN;

    return progress > PROGRESS_MIN ? [{ stageId: stage.id, progress }] : [];
  });
};

export const summarizeStages = (stages: TConstructionStageView[]): TConstructionSummary => {
  let completed = 0;
  let inProgress = 0;
  let pending = 0;
  let totalProgress = 0;
  let activeStage: TConstructionSummary["activeStage"] = null;
  let nextStage: TConstructionSummary["nextStage"] = null;

  for (const stage of stages) {
    totalProgress += stage.progress;

    if (stage.status === "completed") {
      completed += 1;
    } else if (stage.status === "in-progress") {
      inProgress += 1;
      activeStage ??= {
        stageId: stage.stageId,
        name: stage.name,
        progress: stage.progress,
      };
    } else {
      pending += 1;
      nextStage ??= {
        stageId: stage.stageId,
        name: stage.name,
      };
    }
  }

  const total = stages.length;

  return {
    completed,
    inProgress,
    pending,
    total,
    progress: total > 0 ? Math.round(totalProgress / total) : 0,
    activeStage,
    nextStage,
  };
};
