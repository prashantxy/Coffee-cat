import "server-only";
import { createHash } from "node:crypto";
import { requireEnv } from "./env";
import { clientIp, HttpError, rateLimit } from "./http";
import { safeRedirect } from "./redirect";

const MESSAGES: Record<string, string> = {
  invalid_credentials: "That email and password do not match.",
  email_not_confirmed: "Please confirm your email first. Check your inbox for the link.",
  user_already_exists: "An account with this email already exists. Try logging in.",
  email_exists: "An account with this email already exists. Try logging in.",
  weak_password: "Please choose a stronger password.",
  same_password: "Your new password must be different from the old one.",
  over_email_send_rate_limit: "Too many emails sent. Please wait a while and try again.",
  over_request_rate_limit: "Too many attempts. Please wait a few minutes and try again.",
};

/** Turns known Supabase Auth errors into a safe message. Others are logged and hidden by handle(). */
export function throwAuthError(error: { code?: string }): never {
  const message = MESSAGES[error.code ?? ""];
  if (message) throw new HttpError(400, message);
  throw error;
}

/**
 * Limits guesses per email from one address, plus a looser cap per address,
 * because many mobile customers in India share one IP. The email is hashed so
 * the limiter table holds no personal data.
 */
export async function limitAuth(request: Request, action: string, email: string) {
  const ip = clientIp(request);
  const emailHash = createHash("sha256").update(email).digest("hex").slice(0, 32);
  await rateLimit(`${action}:${ip}`, 100, 900);
  await rateLimit(`${action}:${ip}:${emailHash}`, 10, 900);
}

/** Built from our configured URL, never the Host header, so emailed links cannot be redirected. */
export function emailCallbackUrl(next: string) {
  const site = requireEnv("NEXT_PUBLIC_SITE_URL");
  const target = safeRedirect(next, site);
  const url = new URL("/auth/callback", site);
  url.searchParams.set("next", target.pathname + target.search);
  return url.toString();
}
