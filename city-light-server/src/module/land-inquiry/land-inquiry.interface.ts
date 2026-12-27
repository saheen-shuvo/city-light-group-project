import type { LandInquiryStatus } from "../../../prisma/generated/prisma/enums";

export type TCreateLandInquiryPayload = {
  fullName: string;
  propertyCategory: string;
  landAddress?: string;
  location?: string;
  phone: string;
  landSizeKatha?: number;
  email?: string;
};

export type TCreateLandInquiryRepositoryData = {
  fullName: string;
  propertyCategory: string;
  landAddress: string | null;
  location: string | null;
  phone: string;
  landSizeKatha: number | null;
  email: string | null;
};

export type TUpdateLandInquiryStatusPayload = {
  status: LandInquiryStatus;
};

export type TAdminLandInquiryQuery = {
  page?: string | number;
  limit?: string | number;
  status?: string;
};

export type LandInquiryRecord = {
  id: string;
  fullName: string;
  propertyCategory: string;
  landAddress: string | null;
  location: string | null;
  phone: string;
  landSizeKatha: unknown;
  email: string | null;
  status: LandInquiryStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type LandInquiryRepository = {
  create(data: TCreateLandInquiryRepositoryData): Promise<{ id: string }>;
  findMany(args: {
    skip: number;
    take: number;
    status?: LandInquiryStatus;
  }): Promise<LandInquiryRecord[]>;
  count(status?: LandInquiryStatus): Promise<number>;
  findUnique(id: string): Promise<LandInquiryRecord | null>;
  updateStatus(id: string, status: LandInquiryStatus): Promise<LandInquiryRecord>;
};

export type LandInquiryService = {
  create(payload: TCreateLandInquiryPayload): Promise<{ id: string }>;
  getAll(query?: TAdminLandInquiryQuery): Promise<{
    inquiries: LandInquiryRecord[];
    meta: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }>;
  getById(id: string): Promise<LandInquiryRecord>;
  updateStatus(id: string, payload: TUpdateLandInquiryStatusPayload): Promise<LandInquiryRecord>;
};
