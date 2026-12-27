"use client";

import { useState, type FormEvent } from "react";
import { Field, FormMessage } from "@/components/shop/Field";
import type { Product } from "@/lib/types";
import { btn, card } from "@/lib/ui";
import { useSave } from "./useSave";

export default function ProductForm({ product }: { product: Product }) {
  const { save, busy, error, saved } = useSave();

  const [knownStock, setKnownStock] = useState(product.stock_quantity);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const stock = Number(form.get("stock_quantity"));
    const ok = await save(`/api/admin/products/${product.id}`, {
      price: Number(form.get("price")),
      mrp: form.get("mrp") ? Number(form.get("mrp")) : null,
      ...(stock !== knownStock && { stock_quantity: stock, stock_was: knownStock }),
      is_active: form.has("is_active"),
    });
    if (ok) setKnownStock(stock);
  }

  return (
    <form onSubmit={submit} className={`${card} grid gap-4`}>
      <h2 className="font-display text-2xl uppercase">{product.name}</h2>
      <div className="grid grid-cols-3 gap-4 max-md:grid-cols-1">
        <Field label="Price (₹)" name="price" type="number" min={1} step={1} required defaultValue={product.price} />
        <Field label="MRP (₹)" name="mrp" type="number" min={0} step={1} defaultValue={product.mrp ?? ""} />
        <Field label="Jars in stock" name="stock_quantity" type="number" min={0} step={1} required defaultValue={product.stock_quantity} />
      </div>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="is_active" defaultChecked={product.is_active} className="size-5 accent-pine" />
        On sale in the store
      </label>
      <FormMessage>{error}</FormMessage>
      <FormMessage tone="success">{saved && "Saved."}</FormMessage>
      <button type="submit" disabled={busy} className={`${btn.solid} cursor-pointer justify-self-start`}>Save</button>
    </form>
  );
}
