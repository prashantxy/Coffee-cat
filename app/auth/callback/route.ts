import { NextResponse } from "next/server";
import { safeRedirect } from "@/lib/redirect";
import { createClient } from "@/lib/supabase/server";

/** Exchanges the ?code= from a Supabase email link for a session. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(safeRedirect(searchParams.get("next"), request.url));
  }
  return NextResponse.redirect(new URL("/login?error=link", request.url));
}
