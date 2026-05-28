export type Product = {
  id: number;
  created_at: string;
  fragrance_name: string;
  slug: string;
  brand: string;
  description: string;
  top_notes: string[];
  middle_notes: string[];
  base_notes: string[];
  concentration: string;
  size: string;
  price: number;
  stock: number;
  images: string[];
  featured: boolean;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type Order = {
  id: number;
  user_id: string | null;
  customer_email: string;
  customer_name: string;
  status: string;
  total: number;
  stripe_session_id: string | null;
  created_at: string;
  order_items?: OrderItem[];
};

export type OrderItem = {
  id: number;
  order_id: number;
  product_id: number;
  fragrance_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};
