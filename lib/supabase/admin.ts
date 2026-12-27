import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireEnv } from "../env";
import { fetchWithTimeout } from "./fetch";

/** Service role: bypasses Row Level Security. Server code only. */
export function createAdminClient() {
  return createClient(requireEnv("NEXT_PUBLIC_SUPABASE_URL"), requireEnv("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: fetchWithTimeout() }, // Payment steps are safe to retry.
  });
}
