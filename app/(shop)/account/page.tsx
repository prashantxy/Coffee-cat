import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import LogoutButton from "@/components/auth/LogoutButton";
import Loading from "@/components/shop/Loading";
import { orderLabel } from "@/components/shop/OrderStatus";
import { formatDate, rupees } from "@/lib/format";
import { requireUser } from "@/lib/guards";
import { getMyOrders } from "@/lib/order-queries";
import { btn, card, pageTitle } from "@/lib/ui";

export const metadata: Metadata = { title: "Your orders | Daily Nourish" };

async function Account() {
  const user = await requireUser("/account");
  const orders = await getMyOrders();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p>Logged in as <strong>{user.email}</strong></p>
        <LogoutButton />
      </div>
      {orders.length === 0 ? (
        <div className={`${card} grid justify-items-start gap-4`}>
          <p>You have not ordered anything yet.</p>
          <Link href="/#shop" className={btn.solid}>Shop the blend</Link>
        </div>
      ) : (
        <ul className="grid gap-4">
          {orders.map((order) => (
            <li key={order.id}>
              <Link href={`/orders/${order.id}`} className={`${card} flex flex-wrap items-center justify-between gap-x-8 gap-y-2 no-underline transition-colors hover:bg-butter`}>
                <span>
                  <strong className="font-mono">{order.order_number}</strong>
                  <span className="block text-sm text-ink/70">{formatDate(order.created_at)}</span>
                </span>
                <span>{orderLabel(order)}</span>
                <span className="font-bold tabular-nums">{rupees(order.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function AccountPage() {
  return (
    <div className="grid gap-8">
      <h1 className={pageTitle}>Your orders</h1>
      <Suspense fallback={<Loading />}><Account /></Suspense>
    </div>
  );
}
