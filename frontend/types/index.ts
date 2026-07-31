import type { ReactNode } from 'react';

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  brand?: string;
  category: { _id: string; name: string; slug: string };
  sku: string;
  price: number;
  salePrice?: number;
  stock: number;
  lowStockThreshold: number;
  images: { url: string; publicId: string; altText: string; sortOrder: number }[];
  variants: {
    name: string;
    options: { label: string; price: number; salePrice?: number; stock: number; sku: string }[];
  }[];
  specifications: { label: string; value: string }[];
  isPublished: boolean;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive: boolean;
}

export interface CartItem {
  product: Product;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  variant?: { name: string; label: string };
}

export interface Cart {
  _id?: string;
  items: CartItem[];
}

export interface Order {
  _id: string;
  orderNumber: string;
  customerInformation: {
    fullName: string;
    phone: string;
    email: string;
  };
  items: {
    product: string;
    name: string;
    sku: string;
    price: number;
    quantity: number;
    subtotal: number;
  }[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  currency: string;
  fulfillmentMethod: 'delivery' | 'pickup';
  shippingAddress?: {
    region: string;
    city: string;
    area: string;
    digitalAddress?: string;
  };
  paymentMethod: 'paystack' | 'cash_on_delivery';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: string;
  trackingNumber?: string;
  trackingHistory?: {
    status: string;
    timestamp: string;
    note?: string;
    riderName?: string;
    riderPhone?: string;
    estimatedArrival?: string;
  }[];
  createdAt: string;
}

export interface DeliveryZone {
  _id: string;
  name: string;
  areas: string[];
  deliveryFee: number;
  estimatedDeliveryTime: string;
  isActive: boolean;
}

export interface HeroSlide {
  _id?: string;
  image: { url: string; publicId: string };
  title: string;
  subtitle: string;
  link?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface StoreSettings {
  _id: string;
  storeName: string;
  logo?: string;
  description?: string;
  contactEmail?: string;
  phoneNumber?: string;
  currency: string;
  country?: string;
  address?: string;
  primaryColor: string;
  secondaryColor: string;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  cashOnDeliveryEnabled: boolean;
  paystackEnabled: boolean;
  pickupLocation?: string;
  pickupInstructions?: string;
  heroSlides: HeroSlide[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  errors?: string[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
