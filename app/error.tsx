"use client";

import { btn, pageTitle } from "@/lib/ui";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto grid min-h-[60svh] max-w-[600px] content-center justify-items-start gap-5 px-6 py-16">
      <h1 className={pageTitle}>Something spilled.</h1>
      <p>This page could not load. Please try again in a moment.</p>
      <button type="button" onClick={reset} className={`${btn.solid} cursor-pointer`}>Try again</button>
    </main>
  );
}
