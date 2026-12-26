import { requireAdmin } from "@/lib/admin";
import { handle, HttpError, parseBody } from "@/lib/http";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminCouponSchema } from "@/lib/validators";

const UNIQUE_VIOLATION = "23505";

export async function POST(request: Request) {
  return handle("admin/coupons/create", async () => {
    await requireAdmin();
    const coupon = await parseBody(request, adminCouponSchema);
    const { error } = await createAdminClient().from("coupons").insert(coupon);
    if (error?.code === UNIQUE_VIOLATION) throw new HttpError(409, "A coupon with this code already exists.");
    if (error) throw error;
    return Response.json({ success: true });
  });
}
