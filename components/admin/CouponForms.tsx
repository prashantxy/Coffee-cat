"use client";

import type { FormEvent } from "react";
import { Field, FormMessage } from "@/components/shop/Field";
import { btn, card, input } from "@/lib/ui";
import { useSave } from "./useSave";

export function NewCouponForm() {
  const { save, busy, error, saved } = useSave();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const number = (name: string) => (form.get(name) ? Number(form.get(name)) : null);
    const created = await save("/api/admin/coupons", {
      code: form.get("code"),
      discount_type: form.get("discount_type"),
      discount_value: number("discount_value"),
      min_order_value: number("min_order_value") ?? 0,
      max_discount: number("max_discount"),
      usage_limit: number("usage_limit"),
      per_user_limit: number("per_user_limit"),
      first_order_only: form.has("first_order_only"),
      expires_at: form.get("expires_on") ? `${form.get("expires_on")}T23:59:59+05:30` : null,
    }, "POST");
    if (created) element.reset();
  }

  return (
    <form onSubmit={submit} className={`${card} grid gap-4`}>
      <h2 className="font-display text-2xl uppercase">New coupon</h2>
      <div className="grid grid-cols-3 gap-4 max-md:grid-cols-1">
        <Field label="Code" name="code" required maxLength={40} pattern="[A-Za-z0-9_\-]+" title="Letters, numbers, - and _" />
        <label className="grid gap-1.5">
          <span className="text-sm font-semibold">Discount type</span>
          <select name="discount_type" className={input}>
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed amount (₹)</option>
          </select>
        </label>
        <Field label="Discount" name="discount_value" type="number" min={1} step={1} required />
        <Field label="Minimum order (₹)" name="min_order_value" type="number" min={0} step={1} />
        <Field label="Maximum discount (₹)" name="max_discount" type="number" min={1} step={1} />
        <Field label="Last day" name="expires_on" type="date" />
        <Field label="Total uses" name="usage_limit" type="number" min={1} step={1} />
        <Field label="Uses per customer" name="per_user_limit" type="number" min={1} step={1} />
      </div>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="first_order_only" className="size-5 accent-espresso" />
        First order only
      </label>
      <FormMessage>{error}</FormMessage>
      <FormMessage tone="success">{saved && "Coupon created."}</FormMessage>
      <button type="submit" disabled={busy} className={`${btn.solid} cursor-pointer justify-self-start`}>Create coupon</button>
    </form>
  );
}

export function CouponToggle({ id, code, isActive }: { id: string; code: string; isActive: boolean }) {
  const { save, busy, error } = useSave();
  return (
    <div className="grid gap-2">
      <button type="button" disabled={busy} className={`${btn.ghost} cursor-pointer`} onClick={() => save(`/api/admin/coupons/${id}`, { is_active: !isActive })}>
        {isActive ? "Turn off" : "Turn on"}<span className="sr-only"> {code}</span>
      </button>
      <FormMessage>{error}</FormMessage>
    </div>
  );
}
