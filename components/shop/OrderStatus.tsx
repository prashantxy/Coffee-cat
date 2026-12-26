import type { CustomerOrder } from "@/lib/order-queries";

type StatusFields = Pick<CustomerOrder, "status" | "payment_status">;

export function orderLabel({ status, payment_status }: StatusFields) {
  if (payment_status === "refunded") return "Refunded";
  if (status === "cancelled") return "Cancelled";
  if (payment_status === "failed") return "Payment failed";
  if (payment_status === "pending") return "Awaiting payment";
  return { pending: "Awaiting payment", confirmed: "Confirmed", shipped: "Shipped", delivered: "Delivered" }[status];
}

const STEPS = ["confirmed", "shipped", "delivered"] as const;

export function OrderTracker({ status }: { status: (typeof STEPS)[number] }) {
  const current = STEPS.indexOf(status);
  return (
    <ol className="grid grid-cols-3 gap-2" aria-label="Order progress">
      {STEPS.map((step, i) => (
        <li key={step} aria-current={i === current ? "step" : undefined} className={`grid gap-2 text-sm capitalize ${i <= current ? "font-bold" : "text-ink/70"}`}>
          <span className={`h-2 rounded-full ${i <= current ? "bg-espresso" : "bg-latte"}`} />
          <span>
            {step}
            <span className="sr-only">{i < current ? " (done)" : i > current ? " (not yet)" : ""}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
