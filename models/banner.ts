export interface BannerModel {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  isActive: boolean;
  createdAt?: string; // ISO string representation of Timestamp
}
