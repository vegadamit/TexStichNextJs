export interface DesignModel {
  id: string;
  code: string;
  name: string;
  image: string; // Primary thumbnail URL
  secondaryImages: string[]; // List of secondary image URLs
  price: number;
  stitches: number;
  width: string;
  height: string;
  area: string;
  colorCount: string;
  categoryId: string;
  subCategoryId: string;
  formats: string[]; // e.g. ['DST', 'PES']
  description: string;
  status: 'Published' | 'Draft';
  sales: number;
  designFilePath: string; // URL/Path to design file
  designFileName: string;
  createdAt?: string; // ISO string representation of Timestamp
  designType: string;
  averageRating: number;
  totalReviews: number;
  isFree: boolean;
}
