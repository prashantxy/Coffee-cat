import { checkCoupon, loadOrderItems } from "@/lib/checkout";
import { clientIp, handle, parseBody, rateLimit } from "@/lib/http";
import { getUser } from "@/lib/supabase/server";
import { couponRequestSchema } from "@/lib/validators";

/** Preview only. The coupon is counted when an order is paid. */
export async function POST(request: Request) {
  return handle("coupon/validate", async () => {
    await rateLimit(`coupon:${clientIp(request)}`, 20, 600);
    const { code, items } = await parseBody(request, couponRequestSchema);
    const [user, orderItems] = await Promise.all([getUser(), loadOrderItems(items)]);
    const result = await checkCoupon(code, orderItems, user?.id ?? null);
    return Response.json(
      result.valid ? { ...result, message: `Coupon applied. You save ₹${result.discount}.` } : result,
    );
  });
}
