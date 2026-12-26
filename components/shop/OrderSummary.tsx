import { rupees } from "@/lib/format";
import type { OrderItem } from "@/lib/types";

type Totals = { subtotal: number; discount: number; shipping: number; total: number };

export default function OrderSummary({
  items,
  totals,
  couponCode,
}: {
  items: Pick<OrderItem, "product_id" | "product_name" | "price" | "quantity">[];
  totals: Totals;
  couponCode?: string | null;
}) {
  const row = "flex justify-between gap-4";
  return (
    <div className="grid gap-4 tabular-nums">
      <ul className="grid gap-2">
        {items.map((item) => (
          <li key={item.product_id} className={row}>
            <span>{item.product_name} × {item.quantity}</span>
            <span>{rupees(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className="grid gap-2 border-t-2 border-dashed border-espresso/50 pt-4">
        <div className={row}><dt>Subtotal</dt><dd>{rupees(totals.subtotal)}</dd></div>
        {totals.discount > 0 && (
          <div className={row}><dt>Discount{couponCode && ` (${couponCode})`}</dt><dd>−{rupees(totals.discount)}</dd></div>
        )}
        <div className={row}><dt>Shipping</dt><dd>{totals.shipping > 0 ? rupees(totals.shipping) : "Free"}</dd></div>
        <div className={`${row} text-xl font-bold`}><dt>Total</dt><dd>{rupees(totals.total)}</dd></div>
      </dl>
    </div>
  );
}
