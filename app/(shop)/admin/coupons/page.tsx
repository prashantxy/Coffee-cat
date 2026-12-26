import { Suspense } from "react";
import { CouponToggle, NewCouponForm } from "@/components/admin/CouponForms";
import Loading from "@/components/shop/Loading";
import { formatDate, rupees } from "@/lib/format";
import { requireAdminPage } from "@/lib/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Coupon } from "@/lib/types";
import { card } from "@/lib/ui";

function describe(c: Coupon) {
  return [
    c.discount_type === "percentage" ? `${c.discount_value}% off` : `${rupees(c.discount_value)} off`,
    c.max_discount !== null && `up to ${rupees(c.max_discount)}`,
    c.min_order_value > 0 && `minimum order ${rupees(c.min_order_value)}`,
    c.first_order_only && "first order only",
    c.per_user_limit !== null && `${c.per_user_limit} per customer`,
    c.expires_at && `ends ${formatDate(c.expires_at)}`,
    `used ${c.used_count}${c.usage_limit !== null ? ` of ${c.usage_limit}` : ""} times`,
  ].filter(Boolean).join(" · ");
}

async function Coupons() {
  await requireAdminPage("/admin/coupons");
  const { data, error } = await createAdminClient().from("coupons").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (
    <>
      <NewCouponForm />
      <ul className="grid gap-4">
        {(data as Coupon[]).map((coupon) => (
          <li key={coupon.id} className={`${card} flex flex-wrap items-center justify-between gap-4`}>
            <p>
              <strong className="font-mono">{coupon.code}</strong> {!coupon.is_active && "(off)"}
              <span className="block text-sm text-ink/70">{describe(coupon)}</span>
            </p>
            <CouponToggle id={coupon.id} code={coupon.code} isActive={coupon.is_active} />
          </li>
        ))}
      </ul>
    </>
  );
}

export default function AdminCouponsPage() {
  return <Suspense fallback={<Loading />}><Coupons /></Suspense>;
}
