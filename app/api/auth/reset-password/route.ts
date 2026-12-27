import { throwAuthError } from "@/lib/auth";
import { handle, HttpError, parseBody, rateLimit } from "@/lib/http";
import { createClient, getUser } from "@/lib/supabase/server";
import { resetPasswordSchema } from "@/lib/validators";

export async function POST(request: Request) {
  return handle("auth/reset-password", async () => {
    const user = await getUser();
    if (!user) throw new HttpError(401, "Your reset link has expired. Please ask for a new one.");
    await rateLimit(`reset:${user.id}`, 10, 900);
    const { password } = await parseBody(request, resetPasswordSchema);

    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throwAuthError(error);
    // Log out every other device, in case the old password was stolen.
    const { error: signOutError } = await supabase.auth.signOut({ scope: "others" });
    if (signOutError) console.error("[auth/reset-password] other sessions not ended", signOutError);
    return Response.json({ success: true });
  });
}
