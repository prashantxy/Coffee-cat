"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Field, FormMessage } from "@/components/shop/Field";
import { sendJson } from "@/lib/api-client";
import { safeRedirect } from "@/lib/redirect";
import { btn, card } from "@/lib/ui";

type Mode = "login" | "signup" | "forgot" | "reset";

const COPY: Record<Mode, { submit: string; busy: string }> = {
  login: { submit: "Log in", busy: "Logging in…" },
  signup: { submit: "Create account", busy: "Creating account…" },
  forgot: { submit: "Email me a link", busy: "Sending…" },
  reset: { submit: "Save new password", busy: "Saving…" },
};

const ENDPOINTS: Record<Mode, string> = {
  login: "/api/auth/login",
  signup: "/api/auth/signup",
  forgot: "/api/auth/forgot-password",
  reset: "/api/auth/reset-password",
};

const MIN_PASSWORD = 8;
const link = "inline-block py-2 font-semibold underline underline-offset-4";

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const [error, setError] = useState(
    params.get("error") === "link" ? "That link has expired or was already used. Please try again." : "",
  );

  const next = params.get("next");
  const nextQuery = next ? `?next=${encodeURIComponent(next)}` : "";

  function goNext() {
    const target = safeRedirect(next ?? "/account", window.location.href);
    router.replace(target.pathname + target.search);
    router.refresh();
  }

  /** Returns an error message, or null when it worked. */
  async function run(form: FormData): Promise<string | null> {
    const fields = Object.fromEntries(form);
    const result = await sendJson<{ logged_in?: boolean }>(ENDPOINTS[mode], mode === "signup" && next ? { ...fields, next } : fields);
    if (!result.ok) return result.error;

    if (mode === "signup" && !result.data.logged_in) {
      setDone(`We sent a link to ${fields.email}. Open it on this device to finish creating your account.`);
    } else if (mode === "forgot") {
      setDone(`If ${fields.email} has an account, a reset link is on its way. Open it on this device.`);
    } else {
      goNext();
    }
    return null;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    setError("");
    setBusy(true);
    const failure = await run(form);
    if (failure) setError(failure);
    else element.reset(); // Next.js keeps this page in memory, so do not leave the password in it.
    setBusy(false);
  }

  if (done) return <FormMessage tone="success">{done}</FormMessage>;

  return (
    <form onSubmit={submit} className={`${card} grid gap-4`}>
      {mode === "signup" && <Field label="Full name" name="full_name" autoComplete="name" required maxLength={100} />}
      {mode !== "reset" && <Field label="Email" name="email" type="email" autoComplete="email" required />}
      {mode !== "forgot" && (
        <Field
          label={mode === "reset" ? "New password" : "Password"}
          name="password"
          type="password"
          required
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={mode === "login" ? undefined : MIN_PASSWORD}
          hint={mode === "login" ? undefined : `At least ${MIN_PASSWORD} characters`}
        />
      )}
      <FormMessage>{error}</FormMessage>
      <button type="submit" disabled={busy} className={`${btn.solid} cursor-pointer disabled:opacity-60`}>
        {busy ? COPY[mode].busy : COPY[mode].submit}
      </button>
      {mode === "signup" && (
        <p className="text-sm text-ink/70">
          By creating an account, you agree to our <Link href="/terms" target="_blank" className="underline underline-offset-4">terms</Link> and{" "}
          <Link href="/privacy" target="_blank" className="underline underline-offset-4">privacy policy</Link>.
        </p>
      )}
      {mode === "login" && (
        <div className="flex flex-wrap justify-between gap-3 text-sm">
          <Link href="/forgot-password" className={link}>Forgot password?</Link>
          <span>New here? <Link href={`/signup${nextQuery}`} className={link}>Create an account</Link></span>
        </div>
      )}
      {(mode === "signup" || mode === "forgot") && (
        <p className="text-sm">
          Already have an account? <Link href={`/login${nextQuery}`} className={link}>Log in</Link>
        </p>
      )}
    </form>
  );
}
