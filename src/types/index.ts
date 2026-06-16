export interface Category {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  parentId?: string;
  parentName?: string;
  active: boolean;
  sortOrder: number;
  level: number;
  childCount: number;
  createdAt: string;
}

export interface Listing {
  id: string;
  title: string;
  description?: string;
  price: number;
  negotiable: boolean;
  condition: string;
  location: string;
  wasteCategory: string;
  wasteSubcategory: string;
  wasteChildCategory?: string;
  status: string;
  imageUrls: string[];
  weight?: number;
  weightUnit?: string;
  viewCount: number;
  contactPhone?: string;
  contactEmail?: string;
  sellerId: string;
  sellerName?: string;
  sellerPhone?: string;
  sellerEliteVerified?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MasterData {
  id: string;
  type: string;
  code: string;
  value: string;
  label?: string;
  description?: string;
  parentCode?: string;
  sortOrder: number;
  active: boolean;
  metadata?: string;
}

export interface Order {
  id: string;
  status: string;
  message: string;
  offeredPrice?: number;
  sellerNote?: string;
  contactPreference: string;
  listingId: string;
  listingTitle?: string;
  listingPrice?: number;
  listingImageUrl?: string;
  buyerId: string;
  buyerName?: string;
  buyerPhone?: string;
  sellerId: string;
  sellerName?: string;
  sellerPhone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  token: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  fullName: string;
  eliteVerified?: boolean;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  status?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface CartItem {
  listing: Listing;
  quantity: number;
}
