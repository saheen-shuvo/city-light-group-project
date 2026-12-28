import type {
  Property,
  PropertyPagination,
  PropertyStatus,
  PropertyType,
} from "@/lib/types/property.types";

export type ConstructionPhase = "ONGOING" | "COMPLETED";

export type ConstructionStageStatus = "completed" | "in-progress" | "pending";

export type LocalizedConstructionText = Record<"en" | "bn", string>;

export interface ConstructionStageDefinition {
  id: number;
  name: LocalizedConstructionText;
}

export interface ConstructionStageProgress {
  stageId: number;
  name: LocalizedConstructionText;
  status: ConstructionStageStatus;
  /** Completion percentage for this individual stage (0-100). */
  progress: number;
}

export interface ConstructionSummary {
  completed: number;
  inProgress: number;
  pending: number;
  total: number;
  /** Overall project progress percentage (0-100). */
  progress: number;
  activeStage: {
    stageId: number;
    name: LocalizedConstructionText;
    progress: number;
  } | null;
  nextStage: {
    stageId: number;
    name: LocalizedConstructionText;
  } | null;
}

export interface PublicConstructionStatus extends ConstructionSummary {
  id: string;
  phase: ConstructionPhase;
  summary: string | null;
  updatedAt: string;
}

export interface PublicConstructionStatusDetail
  extends PublicConstructionStatus {
  stages: ConstructionStageProgress[];
}

export interface PublicConstructionStatusOverviewItem {
  property: Property;
  constructionStatus: PublicConstructionStatus | null;
}

export interface PublicConstructionStatusDetailItem {
  property: Property;
  constructionStatus: PublicConstructionStatusDetail | null;
}

export interface AdminConstructionStatusProperty {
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
  completionDate: string | null;
  totalFloors: number | null;
  totalUnits: number | null;
}

export interface AdminConstructionStatusListItem
  extends PublicConstructionStatus {
  propertyId: string;
  isPublished: boolean;
  createdAt: string;
  property: AdminConstructionStatusProperty;
}

export interface AdminConstructionStatusDetail
  extends AdminConstructionStatusListItem {
  stages: ConstructionStageProgress[];
}

export interface AdminConstructionPropertyOption {
  id: string;
  title: string;
  slug: string;
  status: PropertyStatus;
  coverImage: string | null;
  locationLabel: string;
  constructionStatusId: string | null;
}

export interface AdminConstructionStatusOptions {
  stages: ConstructionStageDefinition[];
  properties: AdminConstructionPropertyOption[];
}

export interface AdminConstructionStatusFilters {
  page?: number;
  limit?: number;
  search?: string;
  phase?: ConstructionPhase;
  isPublished?: boolean;
}

export interface AdminConstructionStatusListResult {
  constructionStatuses: AdminConstructionStatusListItem[];
  meta: PropertyPagination;
}

export interface ConstructionStageInput {
  stageId: number;
  progress: number;
}

export interface CreateAdminConstructionStatusPayload {
  propertyId: string;
  phase?: ConstructionPhase;
  summary?: string | null;
  isPublished?: boolean;
  stages?: ConstructionStageInput[];
}

export type UpdateAdminConstructionStatusPayload = Omit<
  Partial<CreateAdminConstructionStatusPayload>,
  "propertyId"
>;
