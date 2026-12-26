import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireEnv } from "../env";

/** Service role: bypasses Row Level Security. Server code only. */
export function createAdminClient() {
  return createClient(requireEnv("NEXT_PUBLIC_SUPABASE_URL"), requireEnv("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      // Fail instead of hanging when the database is slow. Payment steps are safe to retry.
      fetch: (input, init) => fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(10_000) }),
    },
  });
}
