import type { InquiryStatus, InquiryType } from "../../../prisma/generated/prisma/enums";
import type {
  TCreatePropertyInquiryPayload,
  TListPropertyInquiriesQuery,
  TUpdatePropertyInquiryStatusPayload,
} from "./property-inquiry.validation";

export type TPropertyInquiryData = {
  type: InquiryType;
  propertyId: string;
  fullName: string;
  email: string;
  phone: string;
  message: string | null;
  preferredDate: Date | null;
};

export type TPropertyInquiryFilter = {
  status?: InquiryStatus | undefined;
  type?: InquiryType | undefined;
};

export type PropertyInquiryRecord = Omit<TPropertyInquiryData, "propertyId"> & {
  id: string;
  propertyId: string | null;
  /** Null once the property has been deleted. */
  property: { title: string; slug: string } | null;
  status: InquiryStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type PropertyInquiryRepository = {
  isPropertyPublished(propertyId: string): Promise<boolean>;
  create(data: TPropertyInquiryData): Promise<{ id: string }>;
  findMany(args: {
    skip: number;
    take: number;
    filter: TPropertyInquiryFilter;
  }): Promise<PropertyInquiryRecord[]>;
  count(filter: TPropertyInquiryFilter): Promise<number>;
  findUnique(id: string): Promise<PropertyInquiryRecord | null>;
  updateStatus(id: string, status: InquiryStatus): Promise<PropertyInquiryRecord>;
};

export type PropertyInquiryService = {
  create(payload: TCreatePropertyInquiryPayload): Promise<{ id: string }>;
  getAll(query?: TListPropertyInquiriesQuery): Promise<{
    inquiries: PropertyInquiryRecord[];
    meta: { page: number; limit: number; total: number; totalPages: number };
  }>;
  getById(id: string): Promise<PropertyInquiryRecord>;
  updateStatus(
    id: string,
    payload: TUpdatePropertyInquiryStatusPayload,
  ): Promise<PropertyInquiryRecord>;
};
