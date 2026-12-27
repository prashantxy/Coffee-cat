import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { FormMessage } from "@/components/shop/Field";
import Loading from "@/components/shop/Loading";
import { orderLabel, OrderTracker } from "@/components/shop/OrderStatus";
import OrderSummary from "@/components/shop/OrderSummary";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/guards";
import { getMyOrder } from "@/lib/order-queries";
import { STORE } from "@/lib/store-config";
import { card, pageTitle } from "@/lib/ui";

export const metadata: Metadata = { title: "Order details | Daily Nourish" };

async function OrderDetails({ params, searchParams }: PageProps<"/orders/[id]">) {
  const [{ id }, { placed }] = await Promise.all([params, searchParams]);
  if (!z.uuid().safeParse(id).success) notFound();
  await requireUser(`/orders/${id}`);
  const order = await getMyOrder(id);
  if (!order) notFound();

  const address = order.shipping_address;
  const paid = order.payment_status === "paid";
  const { status } = order;

  return (
    <>
      <div className="grid gap-2">
        <h1 className={pageTitle}>{placed && paid ? "Thank you!" : "Your order"}</h1>
        <p><strong className="font-mono">{order.order_number}</strong> · {formatDate(order.created_at)} · {orderLabel(order)}</p>
      </div>
      {placed && paid && <FormMessage tone="success">Your payment is confirmed. We will email you when your order ships.</FormMessage>}
      {placed && order.payment_status === "pending" && (
        <FormMessage tone="success">
          We are waiting for your payment to be confirmed. This can take a few minutes, so please do not pay again. Reload this page to check.
        </FormMessage>
      )}

      <div className="grid grid-cols-[1.2fr_1fr] items-start gap-8 max-md:grid-cols-1">
        <div className="grid gap-8">
          {paid && status !== "pending" && status !== "cancelled" && (
            <section aria-label="Tracking" className={`${card} grid gap-5`}>
              <OrderTracker status={status} />
              {order.tracking_number && (
                <p>
                  {order.courier}: <strong className="font-mono">{order.tracking_number}</strong>
                  {order.tracking_url && (
                    <a href={order.tracking_url} target="_blank" rel="noreferrer" className="ml-3 font-semibold underline underline-offset-4">Track parcel</a>
                  )}
                </p>
              )}
            </section>
          )}
          <section aria-labelledby="address-title" className={card}>
            <h2 id="address-title" className="mb-3 font-display text-2xl uppercase">Delivery address</h2>
            <address className="not-italic">
              {address.full_name}<br />
              {address.address_line1}<br />
              {address.address_line2 && <>{address.address_line2}<br /></>}
              {address.city}, {address.state} {address.pincode}<br />
              {address.phone}
            </address>
          </section>
        </div>
        <section aria-labelledby="items-title" className={card}>
          <h2 id="items-title" className="mb-4 font-display text-2xl uppercase">Summary</h2>
          <OrderSummary items={order.items} totals={order} couponCode={order.coupon_code} />
        </section>
      </div>
      <p className="text-sm">
        Need help? Email <a className="inline-block py-2 underline" href={`mailto:${STORE.supportEmail}?subject=Order%20${order.order_number}`}>{STORE.supportEmail}</a>.{" "}
        <Link href="/account" className="inline-block py-2 underline">See all your orders</Link>
      </p>
    </>
  );
}

export default function OrderPage(props: PageProps<"/orders/[id]">) {
  return <div className="grid gap-8"><Suspense fallback={<Loading label="Loading your order…" />}><OrderDetails {...props} /></Suspense></div>;
}
