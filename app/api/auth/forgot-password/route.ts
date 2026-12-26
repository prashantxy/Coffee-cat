import { emailCallbackUrl, limitAuth, throwAuthError } from "@/lib/auth";
import { handle, parseBody } from "@/lib/http";
import { createClient } from "@/lib/supabase/server";
import { forgotPasswordSchema } from "@/lib/validators";

/** Gives the same answer whether or not the account exists. */
export async function POST(request: Request) {
  return handle("auth/forgot-password", async () => {
    const { email } = await parseBody(request, forgotPasswordSchema);
    await limitAuth(request, "forgot", email);
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: emailCallbackUrl("/reset-password") });
    if (error) throwAuthError(error);
    return Response.json({ success: true });
  });
}
