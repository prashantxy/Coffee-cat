"use client";

import type { FormEvent } from "react";
import { Field, FormMessage } from "@/components/shop/Field";
import type { Product } from "@/lib/types";
import { btn, card } from "@/lib/ui";
import { useSave } from "./useSave";

export default function ProductForm({ product }: { product: Product }) {
  const { save, busy, error, saved } = useSave();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    save(`/api/admin/products/${product.id}`, {
      price: Number(form.get("price")),
      mrp: form.get("mrp") ? Number(form.get("mrp")) : null,
      stock_quantity: Number(form.get("stock_quantity")),
      is_active: form.has("is_active"),
    });
  }

  return (
    <form onSubmit={submit} className={`${card} grid gap-4`}>
      <h2 className="font-display text-2xl uppercase">{product.name} {product.size}</h2>
      <div className="grid grid-cols-3 gap-4 max-md:grid-cols-1">
        <Field label="Price (₹)" name="price" type="number" min={1} step={1} required defaultValue={product.price} />
        <Field label="MRP (₹)" name="mrp" type="number" min={0} step={1} defaultValue={product.mrp ?? ""} />
        <Field label="Jars in stock" name="stock_quantity" type="number" min={0} step={1} required defaultValue={product.stock_quantity} />
      </div>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="is_active" defaultChecked={product.is_active} className="size-5 accent-espresso" />
        On sale in the store
      </label>
      <FormMessage>{error}</FormMessage>
      <FormMessage tone="success">{saved && "Saved."}</FormMessage>
      <button type="submit" disabled={busy} className={`${btn.solid} cursor-pointer justify-self-start`}>Save</button>
    </form>
  );
}
