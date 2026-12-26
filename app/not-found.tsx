import Link from "next/link";
import { btn, pageTitle } from "@/lib/ui";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-[60svh] max-w-[600px] content-center justify-items-start gap-5 px-6 py-16">
      <h1 className={pageTitle}>Page not found</h1>
      <p>This page does not exist, or you do not have access to it.</p>
      <Link href="/" className={btn.solid}>Back to the store</Link>
    </main>
  );
}
