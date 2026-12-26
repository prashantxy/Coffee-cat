import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { sendShippingEmail } from "@/lib/email/send";
import { handle, HttpError, parseBody } from "@/lib/http";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Order, OrderStatus } from "@/lib/types";
import { adminOrderUpdateSchema } from "@/lib/validators";

/** Which current statuses each new status may follow. */
const ALLOWED_FROM: Record<"shipped" | "delivered" | "cancelled", OrderStatus[]> = {
  shipped: ["confirmed"],
  delivered: ["shipped"],
  cancelled: ["pending", "confirmed"],
};

/** Cancelling does not refund: issue refunds in the Razorpay dashboard. */
export async function PATCH(request: Request, ctx: RouteContext<"/api/admin/orders/[id]">) {
  return handle("admin/orders/update", async () => {
    await requireAdmin();
    const { id } = await ctx.params;
    if (!z.uuid().safeParse(id).success) throw new HttpError(404, "Order not found.");
    const update = await parseBody(request, adminOrderUpdateSchema);

    const { data, error } = await createAdminClient()
      .from("orders")
      .update(update)
      .eq("id", id)
      .in("status", ALLOWED_FROM[update.status])
      .select("*")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new HttpError(409, `This order cannot be marked ${update.status}.`);

    const order = data as Order;
    const emailSent = update.status === "shipped" ? await sendShippingEmail(order) : undefined;
    return Response.json({ order, email_sent: emailSent });
  });
}
