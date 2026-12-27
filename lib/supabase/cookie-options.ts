import type { CookieOptionsWithName } from "@supabase/ssr";

/** HttpOnly hides the session from browser JavaScript, so an injected script cannot steal it. */
export const cookieOptions: CookieOptionsWithName = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};
