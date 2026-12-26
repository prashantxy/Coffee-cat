import "server-only";
import { HttpError } from "./http";
import { evaluateCoupon, type CouponResult } from "./pricing";
import { createAdminClient } from "./supabase/admin";
import type { Coupon, OrderItem, Product } from "./types";

/** Turns cart lines into order lines using database names and prices. */
export async function loadOrderItems(lines: { product_id: string; quantity: number }[]): Promise<OrderItem[]> {
  const { data, error } = await createAdminClient()
    .from("products")
    .select("id, name, price, image_url, in_stock, stock_quantity, is_active")
    .in("id", lines.map((line) => line.product_id));
  if (error) throw error;

  const products = new Map((data as Product[]).map((product) => [product.id, product]));
  return lines.map(({ product_id, quantity }) => {
    const product = products.get(product_id);
    if (!product?.is_active) throw new HttpError(409, "An item in your cart is no longer available.");
    if (!product.in_stock || product.stock_quantity < 1) {
      throw new HttpError(409, `${product.name} is out of stock.`);
    }
    if (product.stock_quantity < quantity) {
      throw new HttpError(409, `Only ${product.stock_quantity} of ${product.name} left in stock.`);
    }
    return { product_id, product_name: product.name, price: product.price, quantity, image_url: product.image_url };
  });
}

export async function checkCoupon(code: string, items: OrderItem[], userId: string | null): Promise<CouponResult> {
  const db = createAdminClient();
  const { data, error } = await db.from("coupons").select("*").eq("code", code).maybeSingle();
  if (error) throw error;
  const coupon = data as Coupon | null;

  let userRedemptions = 0;
  let userPaidOrders = 0;
  if (coupon && userId) {
    const [redemptions, orders] = await Promise.all([
      db
        .from("coupon_redemptions")
        .select("order_id", { count: "exact", head: true })
        .eq("coupon_id", coupon.id)
        .eq("user_id", userId),
      db
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .in("payment_status", ["paid", "refunded"]),
    ]);
    if (redemptions.error) throw redemptions.error;
    if (orders.error) throw orders.error;
    userRedemptions = redemptions.count ?? 0;
    userPaidOrders = orders.count ?? 0;
  }
  return evaluateCoupon(coupon, items, { userId, userRedemptions, userPaidOrders });
}
