import type {
  ConstructionPhase,
  PropertyStatus,
  PropertyType,
} from "../../../prisma/generated/prisma/enums";

export type TConstructionStageStatus = "completed" | "in-progress" | "pending";

export type TLocalizedStageName = {
  en: string;
  bn: string;
};

export type TConstructionStageDefinition = {
  id: number;
  name: TLocalizedStageName;
};

export type TConstructionStageProgressInput = {
  stageId: number;
  progress: number;
};

export type TConstructionStageView = {
  stageId: number;
  name: TLocalizedStageName;
  status: TConstructionStageStatus;
  progress: number;
};

export type TConstructionSummary = {
  completed: number;
  inProgress: number;
  pending: number;
  total: number;
  /** Overall project progress percentage (0-100), averaged across all stages. */
  progress: number;
  activeStage: {
    stageId: number;
    name: TLocalizedStageName;
    progress: number;
  } | null;
  nextStage: {
    stageId: number;
    name: TLocalizedStageName;
  } | null;
};

export type TConstructionStatusBase = TConstructionSummary & {
  id: string;
  phase: ConstructionPhase;
  summary: string | null;
  updatedAt: Date;
};

export type TPublicConstructionStatusDetail = TConstructionStatusBase & {
  stages: TConstructionStageView[];
};

export type TAdminConstructionStatusProperty = {
  id: string;
  title: string;
  slug: string;
  status: PropertyStatus;
  type: PropertyType;
  coverImage: string | null;
  address: string | null;
  location: {
    name: string;
    area: string | null;
    city: string | null;
  };
  category: {
    name: string;
  };
  completionDate: Date | null;
  totalFloors: number | null;
  totalUnits: number | null;
};

export type TAdminConstructionStatusListItem = TConstructionStatusBase & {
  propertyId: string;
  isPublished: boolean;
  createdAt: Date;
  property: TAdminConstructionStatusProperty;
};

export type TAdminConstructionStatusDetail = TAdminConstructionStatusListItem & {
  stages: TConstructionStageView[];
};

export type TAdminConstructionStatusQuery = {
  page?: string | number;
  limit?: string | number;
  search?: string;
  phase?: string;
  isPublished?: string | boolean;
};

export type TAdminConstructionPropertyOption = {
  id: string;
  title: string;
  slug: string;
  status: PropertyStatus;
  coverImage: string | null;
  locationLabel: string;
  constructionStatusId: string | null;
};

export type TAdminConstructionStatusOptions = {
  stages: TConstructionStageDefinition[];
  properties: TAdminConstructionPropertyOption[];
};
