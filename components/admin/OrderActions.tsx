"use client";

import { useState, type FormEvent } from "react";
import { Field, FormMessage } from "@/components/shop/Field";
import type { OrderStatus } from "@/lib/types";
import { btn } from "@/lib/ui";
import { useSave } from "./useSave";

export default function OrderActions({ id, status, refundDue }: { id: string; status: OrderStatus; refundDue: boolean }) {
  const { save, busy, error } = useSave();
  const [open, setOpen] = useState<"ship" | "cancel" | null>(null);
  const [emailFailed, setEmailFailed] = useState(false);
  const url = `/api/admin/orders/${id}`;

  async function ship(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const result = await save<{ email_sent: boolean }>(url, { status: "shipped", ...form, tracking_url: form.tracking_url || undefined });
    if (!result) return;
    setOpen(null);
    setEmailFailed(!result.email_sent);
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-3">
        {status === "confirmed" && <button type="button" className={`${btn.solid} cursor-pointer`} aria-expanded={open === "ship"} onClick={() => setOpen(open === "ship" ? null : "ship")}>Mark shipped</button>}
        {status === "shipped" && <button type="button" disabled={busy} className={`${btn.solid} cursor-pointer`} onClick={() => save(url, { status: "delivered" })}>Mark delivered</button>}
        {(status === "pending" || status === "confirmed") && <button type="button" className={`${btn.ghost} cursor-pointer`} aria-expanded={open === "cancel"} onClick={() => setOpen(open === "cancel" ? null : "cancel")}>Cancel order</button>}
      </div>
      {open === "ship" && (
        <form onSubmit={ship} className="grid grid-cols-3 items-end gap-3 max-md:grid-cols-1">
          <Field label="Courier" name="courier" required maxLength={100} />
          <Field label="Tracking number" name="tracking_number" required maxLength={100} />
          <Field label="Tracking link" name="tracking_url" type="url" placeholder="https://" maxLength={500} />
          <button type="submit" disabled={busy} className={`${btn.solid} cursor-pointer`}>Ship and email customer</button>
        </form>
      )}
      {open === "cancel" && (
        <div className="grid justify-items-start gap-3">
          <p className="text-sm">{refundDue ? "This does not refund the customer. Issue the refund in the Razorpay dashboard, and add the stock back if it was not shipped." : "This order has not been paid."}</p>
          <button type="button" disabled={busy} className={`${btn.solid} cursor-pointer`} onClick={async () => (await save(url, { status: "cancelled" })) && setOpen(null)}>Yes, cancel this order</button>
        </div>
      )}
      <FormMessage>{error}</FormMessage>
      <FormMessage>{emailFailed && "Marked as shipped, but the email could not be sent. Please tell the customer yourself."}</FormMessage>
    </div>
  );
}
