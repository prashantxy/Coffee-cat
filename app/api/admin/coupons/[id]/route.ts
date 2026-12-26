import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { handle, HttpError, parseBody } from "@/lib/http";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminCouponUpdateSchema } from "@/lib/validators";

export async function PATCH(request: Request, ctx: RouteContext<"/api/admin/coupons/[id]">) {
  return handle("admin/coupons/update", async () => {
    await requireAdmin();
    const { id } = await ctx.params;
    if (!z.uuid().safeParse(id).success) throw new HttpError(404, "Coupon not found.");
    const update = await parseBody(request, adminCouponUpdateSchema);
    const { data, error } = await createAdminClient().from("coupons").update(update).eq("id", id).select("id").maybeSingle();
    if (error) throw error;
    if (!data) throw new HttpError(404, "Coupon not found.");
    return Response.json({ success: true });
  });
}
