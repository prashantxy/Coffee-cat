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
    const update = await parseBody(request, adminProductUpdateSchema);
    const { data, error } = await createAdminClient().from("products").update(update).eq("id", id).select("id").maybeSingle();
    if (error) throw error;
    if (!data) throw new HttpError(404, "Product not found.");
    revalidateTag(PRODUCTS_TAG, { expire: 0 }); // Show the new price straight away.
    return Response.json({ success: true });
  });
}
