export interface OrderItem {
  id: string;
  title: string;
  creator: string;
  price: number;
  image: string;
  formats: string[];
  license: string;
  designFilePath: string;
}

export interface BillingDetails {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
}

export interface OrderModel {
  id: string;
  userId: string;
  createdAt: string; // ISO string representation
  status: 'Completed' | 'Refund Requested' | 'Refunded' | 'Processing' | 'Cancelled';
  paymentMethod: string;
  amount: number;
  items: OrderItem[];
  billingDetails?: BillingDetails;
  paymentStatus: 'Paid' | 'Refund Requested' | 'Refunded' | 'Pending' | 'Failed';

  // Razorpay Payment & Refund Metadata
  paymentId?: string;
  razorpayOrderId?: string;
  refundId?: string;
  refundReason?: string;
  refundAmount?: number;
  refundStatus?: string;
  refundedAt?: string; // ISO string representation
}
