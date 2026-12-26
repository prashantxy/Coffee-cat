import { handle } from "@/lib/http";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  return handle("auth/logout", async () => {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) throw error;
    return Response.json({ success: true });
  });
}
