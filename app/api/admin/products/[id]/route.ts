import { revalidateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { handle, HttpError, parseBody } from "@/lib/http";
import { PRODUCTS_TAG } from "@/lib/products";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminProductUpdateSchema } from "@/lib/validators";

export async function PATCH(request: Request, ctx: RouteContext<"/api/admin/products/[id]">) {
  return handle("admin/products/update", async () => {
    await requireAdmin();
    const { id } = await ctx.params;
    if (!z.uuid().safeParse(id).success) throw new HttpError(404, "Product not found.");
    const { stock_was, ...changes } = await parseBody(request, adminProductUpdateSchema);
    let query = createAdminClient().from("products").update(changes).eq("id", id);
    // Jars may have sold since the page was opened. Never put them back in stock by accident.
    if (stock_was !== undefined) query = query.eq("stock_quantity", stock_was);
    const { data, error } = await query.select("id").maybeSingle();
    if (error) throw error;
    if (!data && stock_was !== undefined) {
      throw new HttpError(409, "The stock changed while this page was open. Nothing was saved. Reload the page to see the current number.");
    }
    if (!data) throw new HttpError(404, "Product not found.");
    revalidateTag(PRODUCTS_TAG, { expire: 0 }); // Show the new price straight away.
    return Response.json({ success: true });
  });
}
