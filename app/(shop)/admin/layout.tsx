import type { Metadata } from "next";
import Link from "next/link";
import { pageTitle } from "@/lib/ui";

export const metadata: Metadata = { title: "Admin | Daily Nourish", robots: { index: false } };

const link = "py-2 font-semibold underline-offset-4 hover:underline";

/** Each page checks for the admin role itself: layouts do not re-run on every navigation. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className={pageTitle}>Admin</h1>
        <nav aria-label="Admin" className="flex gap-5">
          <Link href="/admin" className={link}>Orders</Link>
          <Link href="/admin/products" className={link}>Products</Link>
          <Link href="/admin/coupons" className={link}>Coupons</Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
