import { limitAuth, throwAuthError } from "@/lib/auth";
import { handle, parseBody } from "@/lib/http";
import { createClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validators";

export async function POST(request: Request) {
  return handle("auth/login", async () => {
    const credentials = await parseBody(request, loginSchema);
    await limitAuth(request, "login", credentials.email);
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(credentials);
    if (error) throwAuthError(error);
    return Response.json({ success: true });
  });
}
