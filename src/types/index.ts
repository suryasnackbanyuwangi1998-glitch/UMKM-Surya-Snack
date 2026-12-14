export interface ProductVariant {
  id?: string | number;
  product_id?: string;
  name: string;
  price: number | null;
  stock: number | null;
  weight?: string | null;
  origin?: string | null;
  expired_date?: string | null;
  image_url?: string | null;
  description?: string | null;
  ingredients?: string | null;
  key_features?: string[] | string | null;
  packaging_standard?: string | null;
  is_popular?: boolean | null;
  is_best_seller?: boolean | null;
  best_seller_reason?: string | null;
  is_active?: boolean | null;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  price: number | null;
  category?: string;
  weight?: string;
  origin?: string;
  expired_date?: string | null;
  stock?: number;
  sales?: number;
  badge?: string;
  description?: string;
  long_description?: string;
  ingredients?: string;
  packaging_standard?: string;
  key_features?: string[] | string;
  image_url?: string | null;
  images?: string[] | string | null;
  is_active?: boolean;
  is_popular?: boolean;
  created_at?: string;
  variants?: ProductVariant[];
}