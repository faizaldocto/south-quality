import type { UserRole } from "@prisma/client";

// Extend Next-Auth types
declare module "next-auth" {
  interface User {
    role: UserRole;
  }
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: UserRole;
    };
  }
}

declare module "next-auth" {
  interface JWT {
    id: string;
    role: UserRole;
  }
}

// Product display types
export interface ProductCard {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  regularPrice: number;
  salePrice?: number;
  lowestVariantPrice?: number;
  primaryImage?: { url: string; alt: string };
  category?: { name: string; slug: string };
  reviewCount: number;
  avgRating: number;
  inStock: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
}

export interface CartState {
  items: CartItemState[];
  subtotal: number;
  discountAmount: number;
  shippingCharge: number;
  total: number;
  couponCode?: string;
  currency: string;
}

export interface CartItemState {
  id: string;
  productId: string;
  variantId?: string;
  name: string;
  variantName?: string;
  imageUrl?: string;
  quantity: number;
  unitPrice: number;
  total: number;
  slug: string;
  sku: string;
}

export interface CheckoutFormData {
  recipientName: string;
  recipientPhone: string;
  email?: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  district?: string;
  state: string;
  pincode: string;
  deliveryNote?: string;
  paymentMethod: string;
  couponCode?: string;
  saveAddress?: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type SortOption =
  | "newest"
  | "oldest"
  | "price_asc"
  | "price_desc"
  | "popular"
  | "best_selling"
  | "rating";

export interface ProductFilter {
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  material?: string;
  sort?: SortOption;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface DashboardStats {
  revenue: {
    today: number;
    thisMonth: number;
    total: number;
    growthPercent: number;
  };
  orders: {
    total: number;
    pending: number;
    processing: number;
    shipped: number;
    delivered: number;
    cancelled: number;
    todayCount: number;
  };
  customers: {
    total: number;
    newThisMonth: number;
    repeatPercent: number;
  };
  products: {
    total: number;
    lowStock: number;
    outOfStock: number;
  };
}
