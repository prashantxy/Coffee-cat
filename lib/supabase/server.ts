import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { requireEnv } from "../env";
import { cookieOptions } from "./cookie-options";

/** Acts as the logged-in user, through their session cookies. */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    {
      cookieOptions,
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
  const { data } = await supabase.auth.getUser();
  return data.user;
}
