import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { safeRedirect } from "@/lib/redirect";
import { createClient } from "@/lib/supabase/server";

/** Handles ?token_hash=&type= links. Unlike /auth/callback, these work on another device. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  if (token_hash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ token_hash, type });
    if (!error) return NextResponse.redirect(safeRedirect(searchParams.get("next"), request.url));
  }
  return NextResponse.redirect(new URL("/login?error=link", request.url));
}
