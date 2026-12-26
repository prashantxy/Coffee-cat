export type Product = {
  id: string;
  name: string;
  slug: string;
  price: number;
  mrp: number | null;
  size: string | null;
  image_url: string | null;
  in_stock: boolean;
  stock_quantity: number;
  is_active: boolean;
};

export type Coupon = {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_value: number;
  max_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  per_user_limit: number | null;
  applies_to_product_ids: string[] | null;
  first_order_only: boolean;
  is_active: boolean;
  expires_at: string | null;
};

export type OrderItem = {
  product_id: string;
  product_name: string;
  price: number;
  quantity: number;
  image_url: string | null;
};

export type ShippingAddress = {
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  pincode: string;
};

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export type Order = {
  id: string;
  order_number: string;
  user_id: string | null;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  payment_status: "pending" | "paid" | "failed" | "refunded";
  payment_id: string | null;
  razorpay_order_id: string | null;
  shipping_address: ShippingAddress;
  coupon_code: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  courier: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};
