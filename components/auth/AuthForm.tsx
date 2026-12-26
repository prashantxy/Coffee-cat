"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Field, FormMessage } from "@/components/shop/Field";
import { authErrorMessage } from "@/lib/auth-errors";
import { safeRedirect } from "@/lib/redirect";
import { createClient } from "@/lib/supabase/client";
import { btn, card } from "@/lib/ui";

type Mode = "login" | "signup" | "forgot" | "reset";

const COPY: Record<Mode, { submit: string; busy: string }> = {
  login: { submit: "Log in", busy: "Logging in…" },
  signup: { submit: "Create account", busy: "Creating account…" },
  forgot: { submit: "Email me a link", busy: "Sending…" },
  reset: { submit: "Save new password", busy: "Saving…" },
};

const MIN_PASSWORD = 8;
const link = "font-semibold underline underline-offset-4";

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

  async function run(form: FormData) {
    const auth = createClient().auth;
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const callback = (path: string) => `${window.location.origin}/auth/callback?next=${encodeURIComponent(path)}`;

    if (mode === "login") {
      const { error } = await auth.signInWithPassword({ email, password });
      if (error) throw error;
      goNext();
    } else if (mode === "signup") {
      const { data, error } = await auth.signUp({
        email,
        password,
        options: { data: { full_name: String(form.get("full_name")).trim() }, emailRedirectTo: callback(next ?? "/account") },
      });
      if (error) throw error;
      if (data.session) goNext();
      else setDone(`We sent a link to ${email}. Open it on this device to finish creating your account.`);
    } else if (mode === "forgot") {
      const { error } = await auth.resetPasswordForEmail(email, { redirectTo: callback("/reset-password") });
      if (error) throw error;
      setDone(`If ${email} has an account, a reset link is on its way. Open it on this device.`);
    } else {
      const { error } = await auth.updateUser({ password });
      if (error) throw error;
      router.replace("/account");
      router.refresh();
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    setError("");
    setBusy(true);
    try {
      await run(form);
      element.reset(); // Next.js keeps this page in memory, so do not leave the password in it.
    } catch (cause) {
      setError(authErrorMessage(cause as { code?: string }));
    }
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
