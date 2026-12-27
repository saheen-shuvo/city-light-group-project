export type ConstructionPhase = "ongoing" | "completed";

export type ConstructionStageStatus = "completed" | "in-progress" | "pending";

export type LocalizedConstructionText = Record<"en" | "bn", string>;

export interface ConstructionStageDefinition {
  id: number;
  name: LocalizedConstructionText;
}

export interface ConstructionStageProgress {
  stageId: number;
  status: ConstructionStageStatus;
  /** Completion percentage for this individual stage (0-100). */
  progress: number;
}

export interface ConstructionProject {
  slug: string;
  title: string;
  location: LocalizedConstructionText;
  image: string;
  phase: ConstructionPhase;
  floors: number;
  units: number | null;
  completionDate: string;
  updatedAt: string;
  workItems: ConstructionStageProgress[];
}

export interface ConstructionSummary {
  completed: number;
  inProgress: number;
  pending: number;
  total: number;
  /** Overall project progress percentage (0-100). */
  progress: number;
  activeStage: {
    stage: ConstructionStageDefinition;
    progress: number;
  } | null;
  nextStage: ConstructionStageDefinition | null;
}

/**
 * The 28 construction milestones shown on every project's status page.
 * Kept in one place so the static data below and the UI share the same order.
 */
export const constructionStages: ConstructionStageDefinition[] = [
  { id: 1, name: { en: "Pile Work", bn: "পাইল ওয়ার্ক" } },
  { id: 2, name: { en: "Grade Beam Work", bn: "গ্রেড বিম ওয়ার্ক" } },
  { id: 3, name: { en: "Earth Cutting Work", bn: "আর্থ কাটিং ওয়ার্ক" } },
  { id: 4, name: { en: "Pile Cap Casting", bn: "পাইল ক্যাপ কাস্টিং" } },
  { id: 5, name: { en: "Superstructure Work", bn: "সুপারস্ট্রাকচার ওয়ার্ক" } },
  {
    id: 6,
    name: {
      en: "Panel Work & Block Work",
      bn: "প্যানেল ওয়ার্ক ও ব্লক ওয়ার্ক",
    },
  },
  {
    id: 7,
    name: {
      en: "Electrical Conduit Work",
      bn: "ইলেকট্রিক্যাল কনডুইট ওয়ার্ক",
    },
  },
  {
    id: 8,
    name: {
      en: "Door Frame Fitting Work",
      bn: "দরজার ফ্রেম ফিটিং ওয়ার্ক",
    },
  },
  {
    id: 9,
    name: {
      en: "Sanitary & Plumbing Line Work",
      bn: "স্যানিটারি ও প্লাম্বিং লাইন ওয়ার্ক",
    },
  },
  {
    id: 10,
    name: {
      en: "Internal Plastering Work",
      bn: "ইন্টারনাল প্লাস্টারিং ওয়ার্ক",
    },
  },
  {
    id: 11,
    name: {
      en: "Electrical Cable Wiring Work",
      bn: "ইলেকট্রিক্যাল কেবল ওয়্যারিং ওয়ার্ক",
    },
  },
  { id: 12, name: { en: "Wall Tiles Work", bn: "ওয়াল টাইলস ওয়ার্ক" } },
  {
    id: 13,
    name: {
      en: "Common Sanitary & Plumbing Work",
      bn: "কমন স্যানিটারি ও প্লাম্বিং ওয়ার্ক",
    },
  },
  {
    id: 14,
    name: {
      en: "External Plastering Work",
      bn: "এক্সটার্নাল প্লাস্টারিং ওয়ার্ক",
    },
  },
  { id: 15, name: { en: "Floor Tiles Work", bn: "ফ্লোর টাইলস ওয়ার্ক" } },
  { id: 16, name: { en: "L.C.C. Work", bn: "এল.সি.সি. ওয়ার্ক" } },
  {
    id: 17,
    name: { en: "Grill & Railing Work", bn: "গ্রিল ও রেলিং ওয়ার্ক" },
  },
  {
    id: 18,
    name: {
      en: "Internal Painting & Polishing Work",
      bn: "ইন্টারনাল পেইন্টিং ও পলিশিং ওয়ার্ক",
    },
  },
  {
    id: 19,
    name: {
      en: "Switch & Socket Fitting Work",
      bn: "সুইচ ও সকেট ফিটিং ওয়ার্ক",
    },
  },
  {
    id: 20,
    name: {
      en: "External Painting Work",
      bn: "এক্সটার্নাল পেইন্টিং ওয়ার্ক",
    },
  },
  { id: 21, name: { en: "Door Shutter Work", bn: "ডোর শাটার ওয়ার্ক" } },
  {
    id: 22,
    name: {
      en: "Aluminium & Glazing Work",
      bn: "অ্যালুমিনিয়াম ও গ্ল্যাজিং ওয়ার্ক",
    },
  },
  {
    id: 23,
    name: {
      en: "Tile Pointing & Marble Finishing Work",
      bn: "টাইল পয়েন্টিং ও মার্বেল ফিনিশিং ওয়ার্ক",
    },
  },
  {
    id: 24,
    name: {
      en: "Commode, Basin & CP Fittings Installation",
      bn: "কমোড, বেসিন ও সি.পি. ফিটিংস ইনস্টলেশন",
    },
  },
  {
    id: 25,
    name: {
      en: "Lift, Generator, Substation & Solar Work",
      bn: "লিফট, জেনারেটর, সাবস্টেশন ও সোলার ওয়ার্ক",
    },
  },
  {
    id: 26,
    name: {
      en: "Boundary Wall & Ground Floor Development",
      bn: "বাউন্ডারি ওয়াল ও গ্রাউন্ড ফ্লোর ডেভেলপমেন্ট",
    },
  },
  {
    id: 27,
    name: { en: "Rooftop Finishing Work", bn: "রুফটপ ফিনিশিং ওয়ার্ক" },
  },
  {
    id: 28,
    name: { en: "Rooftop Gardening Work", bn: "রুফটপ গার্ডেনিং ওয়ার্ক" },
  },
];

const stageById = new Map(
  constructionStages.map((stage) => [stage.id, stage] as const),
);

function createWorkItems(
  completedStages: number,
  activeStageProgress = 0,
): ConstructionStageProgress[] {
  return constructionStages.map((stage) => {
    if (stage.id <= completedStages) {
      return { stageId: stage.id, status: "completed", progress: 100 };
    }

    if (stage.id === completedStages + 1 && activeStageProgress > 0) {
      return {
        stageId: stage.id,
        status: "in-progress",
        progress: activeStageProgress,
      };
    }

    return { stageId: stage.id, status: "pending", progress: 0 };
  });
}

interface ConstructionProjectSeed
  extends Omit<ConstructionProject, "workItems"> {
  completedStages: number;
  activeStageProgress?: number;
}

/*
 * Static placeholder data for the first release. Replace this list (and
 * getConstructionSummary's inputs) with API data when construction statuses
 * become dynamic.
 */
const projectSeeds: ConstructionProjectSeed[] = [
  {
    slug: "city-light-shagufta",
    title: "City Light Shagufta 8 Katha",
    location: {
      en: "Bauniya, Pallabi, Mirpur-12, Dhaka",
      bn: "বাউনিয়া, পল্লবী, মিরপুর-১২, ঢাকা",
    },
    image: "/images/construction-status/shagufta.webp",
    phase: "ongoing",
    floors: 9,
    units: 36,
    completionDate: "2030-06-03",
    updatedAt: "2026-12-20",
    completedStages: 9,
    activeStageProgress: 60,
  },
  {
    slug: "city-light-the-address",
    title: "City Light The Address",
    location: {
      en: "Alauddirtek (Gowalbari), Pallabi, Mirpur-12, Dhaka-1216",
      bn: "আলাউদ্দিনটেক (গোয়ালবাড়ি), পল্লবী, মিরপুর-১২, ঢাকা-১২১৬",
    },
    image: "/images/construction-status/the-address.webp",
    phase: "completed",
    floors: 11,
    units: 18,
    completionDate: "2025-01-01",
    updatedAt: "2025-01-15",
    completedStages: constructionStages.length,
  },
  {
    slug: "city-light-shopno-bilash",
    title: "City Light Shopno Bilash",
    location: {
      en: "Alauddirtek, Pallabi, Mirpur-12, Dhaka",
      bn: "আলাউদ্দিনটেক, পল্লবী, মিরপুর-১২, ঢাকা",
    },
    image: "/images/construction-status/shopno-bilash.webp",
    phase: "completed",
    floors: 11,
    units: null,
    completionDate: "2025-01-01",
    updatedAt: "2025-01-15",
    completedStages: constructionStages.length,
  },
  {
    slug: "pallabi-residential-building",
    title: "Pallabi Residential Building",
    location: {
      en: "Pallabi, Mirpur-12, Dhaka-1216",
      bn: "পল্লবী, মিরপুর-১২, ঢাকা-১২১৬",
    },
    image: "/images/construction-status/pallabi.jpg",
    phase: "completed",
    floors: 10,
    units: 20,
    completionDate: "2025-01-01",
    updatedAt: "2025-01-15",
    completedStages: constructionStages.length,
  },
];

export const constructionProjects: ConstructionProject[] = projectSeeds.map(
  ({
    completedStages,
    activeStageProgress = 0,
    ...project
  }) => ({
    ...project,
    workItems: createWorkItems(completedStages, activeStageProgress),
  }),
);

export function getConstructionProject(
  slug: string,
): ConstructionProject | undefined {
  return constructionProjects.find((project) => project.slug === slug);
}

export function getConstructionStage(
  stageId: number,
): ConstructionStageDefinition | undefined {
  return stageById.get(stageId);
}

export function getConstructionSummary(
  project: ConstructionProject,
): ConstructionSummary {
  let completed = 0;
  let inProgress = 0;
  let pending = 0;
  let progressTotal = 0;
  let activeItem: ConstructionStageProgress | undefined;
  let nextPendingItem: ConstructionStageProgress | undefined;

  for (const item of project.workItems) {
    progressTotal += item.progress;

    if (item.status === "completed") {
      completed += 1;
    } else if (item.status === "in-progress") {
      inProgress += 1;
      activeItem ??= item;
    } else {
      pending += 1;
      nextPendingItem ??= item;
    }
  }

  const total = project.workItems.length;
  const activeStageDefinition = activeItem
    ? stageById.get(activeItem.stageId)
    : undefined;
  const nextStageDefinition = nextPendingItem
    ? stageById.get(nextPendingItem.stageId)
    : undefined;

  return {
    completed,
    inProgress,
    pending,
    total,
    progress: total > 0 ? Math.round(progressTotal / total) : 0,
    activeStage:
      activeItem && activeStageDefinition
        ? { stage: activeStageDefinition, progress: activeItem.progress }
        : null,
    nextStage: nextStageDefinition ?? null,
  };
}
