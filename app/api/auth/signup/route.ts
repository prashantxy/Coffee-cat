import { emailCallbackUrl, limitAuth, throwAuthError } from "@/lib/auth";
import { handle, parseBody } from "@/lib/http";
import { createClient } from "@/lib/supabase/server";
import { signupSchema } from "@/lib/validators";

export async function POST(request: Request) {
  return handle("auth/signup", async () => {
    const { email, password, full_name, next } = await parseBody(request, signupSchema);
    await limitAuth(request, "signup", email);
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name }, emailRedirectTo: emailCallbackUrl(next ?? "/account") },
    });
    if (error) throwAuthError(error);
    return Response.json({ logged_in: data.session !== null });
  });
}
