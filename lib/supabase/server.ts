import "server-only";
import { createServerClient } from "@supabase/ssr";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { requireEnv } from "../env";
import { cookieOptions } from "./cookie-options";
import { fetchWithTimeout } from "./fetch";

/** Acts as the logged-in user, through their session cookies. */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    {
      cookieOptions,
      global: { fetch: fetchWithTimeout() },
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Server Components cannot set cookies. proxy.ts refreshes the session instead.
          }
        },
      },
    },
  );
}

/** The verified user, or null. Checks with the auth server rather than trusting the cookie. */
export async function getUser() {
  await connection(); // Token checks depend on the current time, so never run them in a prefetch.
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  // An outage is not a logout: show an error rather than "please log in".
  if (isAuthRetryableFetchError(error)) throw error;
  return data.user;
}
