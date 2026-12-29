import { prisma } from "../../lib/prisma";
import { publicPropertySelect } from "../assistant/assistant.select";
import type { AssistantCurrentProject } from "../assistant/assistant.interface";
import {
  buildStageViews,
  summarizeStages,
} from "../construction-status/construction-status.helpers";

/**
 * The project page the visitor is on. Only published data is returned, and an
 * unknown slug simply means there is no current project.
 */
export const findCurrentProject = async (slug: string): Promise<AssistantCurrentProject | null> => {
  const row = await prisma.property.findFirst({
    where: { slug, isPublished: true },
    select: {
      ...publicPropertySelect,
      constructionStatus: {
        select: {
          isPublished: true,
          phase: true,
          summary: true,
          stages: { select: { stageId: true, progress: true } },
        },
      },
    },
  });

  if (!row) {
    return null;
  }

  const { constructionStatus: status, ...property } = row;
  const summary = status?.isPublished ? summarizeStages(buildStageViews(status.stages)) : null;

  return {
    // Same cast as assistant.service: Decimal columns serialise as strings.
    property: property as unknown as AssistantCurrentProject["property"],
    construction:
      status && summary
        ? {
            phase: status.phase,
            summary: status.summary,
            progressPercent: summary.progress,
            currentStage: summary.activeStage?.name ?? null,
          }
        : null,
  };
};
