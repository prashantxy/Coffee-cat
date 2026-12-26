import { FREE_SHIPPING_ABOVE, SHIPPING_FEE } from "./store-config.ts";
import type { Coupon, OrderItem } from "./types.ts";

export type CouponContext = {
  /** null when the shopper is not logged in. */
  userId: string | null;
  /** Paid orders that already used this coupon. */
  userRedemptions: number;
  /** Paid orders of any kind. */
  userPaidOrders: number;
  now?: Date;
};

export type CouponResult = { valid: true; discount: number } | { valid: false; message: string };

export const subtotalOf = (items: Pick<OrderItem, "price" | "quantity">[]) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export function evaluateCoupon(coupon: Coupon | null, items: OrderItem[], ctx: CouponContext): CouponResult {
  const reject = (message: string): CouponResult => ({ valid: false, message });

  if (!coupon || !coupon.is_active) return reject("This coupon code is not valid.");
  if (coupon.expires_at && new Date(coupon.expires_at) <= (ctx.now ?? new Date())) {
    return reject("This coupon has expired.");
  }
  if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
    return reject("This coupon has reached its usage limit.");
  }

  const subtotal = subtotalOf(items);
  if (subtotal < coupon.min_order_value) {
    return reject(`This coupon needs a minimum order of ₹${coupon.min_order_value}.`);
  }

  const allowed = coupon.applies_to_product_ids;
  const eligible = allowed ? items.filter((item) => allowed.includes(item.product_id)) : items;
  if (eligible.length === 0) return reject("This coupon does not apply to the items in your cart.");

  if ((coupon.per_user_limit !== null || coupon.first_order_only) && !ctx.userId) {
    return reject("Please log in to use this coupon.");
  }
  if (coupon.per_user_limit !== null && ctx.userRedemptions >= coupon.per_user_limit) {
    return reject("You have already used this coupon.");
  }
  if (coupon.first_order_only && ctx.userPaidOrders > 0) {
    return reject("This coupon is only for your first order.");
  }

  const base = subtotalOf(eligible);
  let discount =
    coupon.discount_type === "percentage"
      ? Math.floor((base * coupon.discount_value) / 100)
      : coupon.discount_value;
  if (coupon.discount_type === "percentage" && coupon.max_discount !== null) {
    discount = Math.min(discount, coupon.max_discount);
  }
  return { valid: true, discount: Math.min(discount, base) };
}

export function calculateTotals(items: OrderItem[], requestedDiscount: number) {
  const subtotal = subtotalOf(items);
  const shipping = FREE_SHIPPING_ABOVE !== null && subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  // Razorpay cannot charge less than ₹1, so a 100% discount leaves ₹1 to pay.
  const discount = Math.min(requestedDiscount, subtotal + shipping - 1);
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
