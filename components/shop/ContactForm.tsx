"use client";

import { useState, type FormEvent } from "react";
import { sendJson } from "@/lib/api-client";
import { btn, card, input } from "@/lib/ui";
import { Field, FormMessage } from "./Field";

export default function ContactForm() {
  const [state, setState] = useState<{ busy?: boolean; error?: string; sent?: boolean }>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setState({ busy: true });
    const result = await sendJson("/api/contact", Object.fromEntries(new FormData(form)));
    if (result.ok) form.reset();
    setState(result.ok ? { sent: true } : { error: result.error });
  }

  return (
    <form onSubmit={submit} className={`${card} grid gap-4`}>
      <Field label="Name" name="name" autoComplete="name" required maxLength={100} />
      <Field label="Email" name="email" type="email" autoComplete="email" required maxLength={254} />
      <label className="grid gap-1.5">
        <span className="text-sm font-semibold">Message</span>
        <textarea name="message" required maxLength={5000} rows={6} className={input} />
      </label>
      <FormMessage>{state.error}</FormMessage>
      <FormMessage tone="success">{state.sent && "Thank you. We have your message and will reply by email."}</FormMessage>
      <button type="submit" disabled={state.busy} className={`${btn.solid} cursor-pointer disabled:opacity-60`}>
        {state.busy ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
