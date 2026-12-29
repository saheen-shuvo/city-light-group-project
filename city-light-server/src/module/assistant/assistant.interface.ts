import type { KnowledgeMatch } from "../knowledge/knowledge.search";
import type { PersonKind, PropertyStatus, PropertyType } from "../../../prisma/generated/prisma/enums";

/** A location row as the filter matcher sees it (public columns only). */
export type AssistantLocation = {
  slug: string;
  name: string;
  city: string | null;
  area: string | null;
};

/** Filters extracted from the visitor's question. */
export type AssistantFilters = {
  /** Slugs of every location mentioned in the question. */
  locationSlugs: string[];
  type?: PropertyType;
  status?: PropertyStatus;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  bedrooms?: number;
  /** Free-text terms that survived keyword/stop-word removal. */
  searchTerms: string[];
};

/** One public property row, as returned to the answer layer. */
export type AssistantPropertyItem = {
  title: string;
  slug: string;
  description: string;
  type: PropertyType;
  status: PropertyStatus;
  price: string | null;
  area: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  address: string | null;
  designConsultant: string | null;
  completionDate: Date | null;
  landArea: string | null;
  landAreaUnit: string | null;
  buildingCount: number | null;
  totalFloors: number | null;
  buildingStructure: string | null;
  basementArea: string | null;
  parkingCount: number | null;
  liftCount: number | null;
  staircaseCount: number | null;
  unitsPerFloor: number | null;
  totalUnits: number | null;
  images: string[];
  isFeatured: boolean;
  category: { name: string; slug: string };
  location: { name: string; slug: string; city: string | null; area: string | null };
  amenities: { amenity: { name: string } }[];
};

/** One public person row (chairman, director or employee). */
export type AssistantPersonItem = {
  kind: string;
  slug: string;
  name: string;
  position: string | null;
  department: string | null;
  bio: string | null;
  speech: string | null;
};

/** The single public company profile row. */
export type AssistantCompanyItem = {
  name: string;
  legalName: string | null;
  motto: string | null;
  vision: string | null;
  establishedYear: number | null;
  about: string | null;
  address: string | null;
  email: string | null;
  phones: string[];
  mapUrl: string | null;
  instagramUrl: string | null;
  linkedinUrl: string | null;
};

/** The project page a chat visitor is currently on. */
export type AssistantCurrentProject = {
  property: AssistantPropertyItem;
  construction: {
    phase: string;
    summary: string | null;
    progressPercent: number;
    currentStage: { en: string; bn: string } | null;
  } | null;
};

/** The whole retrieval result: facts only, no generated prose. */
export type AssistantAnswer = {
  question: string;
  filters: AssistantFilters;
  topics: string[];
  properties: {
    /** Database count of every property matching the filters. */
    total: number;
    byStatus: Record<PropertyStatus, number>;
    byType: Record<PropertyType, number>;
    /** How many rows are actually included in `items`. */
    returned: number;
    items: AssistantPropertyItem[];
  };
  people: {
    /** Database count of public people. */
    total: number;
    /** Database counts per kind, so "how many staff" has an exact answer. */
    byKind: Record<PersonKind, number>;
    items: AssistantPersonItem[];
  };
  company: AssistantCompanyItem | null;
  /** Added by the chat layer: matching knowledge base entries, best first. */
  knowledge?: KnowledgeMatch[];
  currentProject?: AssistantCurrentProject | null;
};
