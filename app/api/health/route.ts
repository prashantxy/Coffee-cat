import { connection } from "next/server";
import { handle } from "@/lib/http";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  await connection(); // Always run at request time, never at build.
  return handle("health", async () => {
    const { error } = await createAdminClient().from("products").select("id").limit(1);
    if (error) throw error;
    return Response.json({ status: "ok", timestamp: new Date().toISOString() });
  });
}
