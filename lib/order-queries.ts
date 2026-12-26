import "server-only";
import { createClient } from "./supabase/server";
import type { Order } from "./types";

export type CustomerOrder = Omit<Order, "notes">;

// Customers have no access to notes, so select("*") would be refused.
const COLUMNS =
  "id, order_number, user_id, items, subtotal, discount, shipping, total, status, payment_status, payment_id, razorpay_order_id, shipping_address, coupon_code, tracking_number, tracking_url, courier, created_at, updated_at";

/** The logged-in customer's own orders: Row Level Security does the filtering. */
export async function getMyOrders(limit = 50): Promise<CustomerOrder[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data as CustomerOrder[];
}

export async function getMyOrder(id: string): Promise<CustomerOrder | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("orders").select(COLUMNS).eq("id", id).maybeSingle();
  if (error) throw error;
  return data as CustomerOrder | null;
}
