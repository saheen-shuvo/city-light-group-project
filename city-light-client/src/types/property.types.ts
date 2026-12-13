export type PropertyStatus = "draft" | "published" | "archived";

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  address: string;
  city: string;
  status: PropertyStatus;
  imageUrls: string[];
  createdAt: string;
  updatedAt: string;
}
