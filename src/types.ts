export interface UspItem {
  title: string;
  iconType: 'shield' | 'handshake' | 'tag';
}

export interface SiteSettings {
  shopName: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  bkashNumber: string;
  nagadNumber: string;
  paymentNotice: string;
  ownerName: string;
  copyrightText: string;
  aboutText: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroImageUrl: string;
  whyTitle: string;
  whyPoints: string[];
  usps: UspItem[];
  benefits: string[];
  updatedAt?: unknown;
}

export interface Category {
  id: string;
  name: string;
  iconType: 'shirt' | 'smartphone' | 'home' | 'book' | 'sparkles' | 'trophy' | 'tag';
  orderIndex: number;
  updatedAt?: unknown;
}

export interface Product {
  id: string;
  title: string;
  price: number;
  stock: number;
  categoryId: string;
  categoryName: string;
  imageUrl: string;
  description: string;
  isPopular: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
}

export type PaymentMethod = 'bkash' | 'nagad' | 'cod';
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  productName: string;
  items?: OrderItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  status: OrderStatus;
  userId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  address?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

// Validation limits matching firebase-blueprint.json verbatim
export const FIELD_LIMITS = {
  shopNameMax: 60,
  taglineMax: 160,
  phoneMax: 30,
  emailMax: 120,
  addressMax: 200,
  orderAddressMax: 300,
  ownerNameMax: 80,
  copyrightMax: 200,
  aboutTextMax: 1500,
  heroTitleMax: 80,
  heroSubtitleMax: 160,
  heroCtaMax: 40,
  imageUrlMax: 150000,
  whyTitleMax: 100,
  categoryNameMax: 80,
  productTitleMax: 120,
  productDescMax: 1500,
  customerNameMax: 100,
  productNameSummaryMax: 300,
  transactionIdMax: 80,
  idPattern: /^[a-zA-Z0-9_-]+$/,
} as const;
