import Link from "next/link";
import { btn } from "@/lib/ui";

export default function AccountLink() {
  return (
    <Link href="/account" aria-label="Your account and orders" className={btn.icon}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </svg>
    </Link>
  );
}
