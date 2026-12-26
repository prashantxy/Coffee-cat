import { requireAdmin } from "@/lib/admin";
import { handle } from "@/lib/http";
import { createAdminClient } from "@/lib/supabase/admin";

const PAGE_SIZE = 50;

/** GET /api/admin/orders?page=1 : newest first. */
export async function GET(request: Request) {
  const page = Math.max(1, Number.parseInt(new URL(request.url).searchParams.get("page") ?? "1", 10) || 1);
  return handle("admin/orders", async () => {
    await requireAdmin();
    const from = (page - 1) * PAGE_SIZE;
    const { data, error } = await createAdminClient()
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    return Response.json({ orders: data, page });
  });
}
