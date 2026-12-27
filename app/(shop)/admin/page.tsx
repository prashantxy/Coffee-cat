import Link from "next/link";
import { Suspense } from "react";
import OrderActions from "@/components/admin/OrderActions";
import Loading from "@/components/shop/Loading";
import { orderLabel } from "@/components/shop/OrderStatus";
import { formatDate, rupees } from "@/lib/format";
import { requireAdminPage } from "@/lib/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Order } from "@/lib/types";
import { card } from "@/lib/ui";

const PAGE_SIZE = 25;

async function Orders({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  await requireAdminPage("/admin");
  const query = await searchParams;
  const page = Math.max(1, Number.parseInt(String(query.page), 10) || 1);
  const showUnpaid = query.show === "all";

  let request = createAdminClient().from("orders").select("*").order("created_at", { ascending: false });
  if (!showUnpaid) request = request.in("payment_status", ["paid", "refunded"]);
  const { data, error } = await request.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE); // One extra row shows if there is a next page.
  if (error) throw error;
  const orders = (data as Order[]).slice(0, PAGE_SIZE);
  const href = (p: number) => `/admin?page=${p}${showUnpaid ? "&show=all" : ""}`;

  return (
    <>
      <Link href={showUnpaid ? "/admin" : "/admin?show=all"} className="justify-self-start py-2 text-sm underline underline-offset-4">
        {showUnpaid ? "Show paid orders only" : "Include unpaid orders"}
      </Link>
      {orders.length === 0 && <p>No orders here yet.</p>}
      <ul className="grid gap-5">
        {orders.map((order) => {
          const a = order.shipping_address;
          return (
            <li key={order.id} className={`${card} grid gap-4`}>
              <div className="flex flex-wrap justify-between gap-3">
                <p><strong className="font-mono">{order.order_number}</strong> · {formatDate(order.created_at)}</p>
                <p><strong>{orderLabel(order)}</strong> · {rupees(order.total)}</p>
              </div>
              {order.notes && <p className="rounded-[10px] bg-[#fbe3dc] px-3.5 py-2.5 text-sm text-[#7a1f0c]"><strong>Check:</strong> {order.notes}</p>}
              <div className="grid grid-cols-2 gap-4 text-sm max-md:grid-cols-1">
                <ul>
                  {order.items.map((item) => <li key={item.product_id}>{item.product_name} × {item.quantity}</li>)}
                  {order.coupon_code && <li>Coupon {order.coupon_code} (−{rupees(order.discount)})</li>}
                  <li className="mt-2 text-ink/70">Payment: {order.payment_id ?? "none"}</li>
                  {order.tracking_number && <li className="text-ink/70">{order.courier}: {order.tracking_number}</li>}
                </ul>
                <address className="not-italic">
                  {a.full_name}, {a.phone}<br />
                  {[a.address_line1, a.address_line2, a.city].filter(Boolean).join(", ")}<br />
                  {a.state} {a.pincode}
                </address>
              </div>
              <OrderActions id={order.id} status={order.status} refundDue={order.payment_status === "paid"} />
            </li>
          );
        })}
      </ul>
      <nav aria-label="Pages" className="flex justify-between">
        {page > 1 ? <Link href={href(page - 1)} className="underline">Newer</Link> : <span />}
        {data.length > PAGE_SIZE && <Link href={href(page + 1)} className="underline">Older</Link>}
      </nav>
    </>
  );
}

export default function AdminOrdersPage({ searchParams }: PageProps<"/admin">) {
  return <Suspense fallback={<Loading />}><Orders searchParams={searchParams} /></Suspense>;
}
