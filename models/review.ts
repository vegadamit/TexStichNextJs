export interface ReviewModel {
  id: string;
  designId: string;
  designName: string;
  designImage: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  createdAt?: string; // ISO string representation
  isVerifiedPurchase: boolean;
}
