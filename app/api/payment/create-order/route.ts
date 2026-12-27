import { randomInt } from "node:crypto";
import { checkCoupon, loadOrderItems } from "@/lib/checkout";
import { handle, HttpError, parseBody, rateLimit } from "@/lib/http";
import { calculateTotals } from "@/lib/pricing";
import { createRazorpayOrder } from "@/lib/razorpay";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";
import { createOrderSchema } from "@/lib/validators";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** e.g. DN-261226-K7PQ2M */
function newOrderNumber() {
  const date = new Date().toISOString().slice(2, 10).replaceAll("-", "");
  const suffix = Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `DN-${date}-${suffix}`;
}

export async function POST(request: Request) {
  return handle("payment/create-order", async () => {
    const user = await getUser();
    if (!user) throw new HttpError(401, "Please log in to place an order.");
    await rateLimit(`create-order:${user.id}`, 15, 600);

    const { items, shipping_address, coupon_code } = await parseBody(request, createOrderSchema);
    const orderItems = await loadOrderItems(items);

    let discount = 0;
    if (coupon_code) {
      const coupon = await checkCoupon(coupon_code, orderItems, user.id);
      if (!coupon.valid) throw new HttpError(400, coupon.message);
      discount = coupon.discount;
    }
    const totals = calculateTotals(orderItems, discount);

    const orderNumber = newOrderNumber();
    const gatewayOrder = await createRazorpayOrder(totals.total, orderNumber).catch((error) => {
      console.error("[payment/create-order] Razorpay", error);
      throw new HttpError(502, "Our payment partner is not responding. You have not been charged. Please try again in a few minutes.");
    });

    const { data, error } = await createAdminClient()
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: user.id,
        items: orderItems,
        ...totals,
        razorpay_order_id: gatewayOrder.id,
        shipping_address,
        coupon_code: coupon_code || null,
      })
      .select("id")
      .single();
    if (error) throw error;

    return Response.json({ order_id: data.id, razorpay_order_id: gatewayOrder.id, amount: gatewayOrder.amount });
  });
}
