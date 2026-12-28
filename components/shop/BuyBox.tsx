"use client";

import { useState } from "react";
import { MAX_QUANTITY_PER_ITEM } from "@/lib/store-config";
import { rupees } from "@/lib/format";
import type { Product } from "@/lib/types";
import { btn } from "@/lib/ui";
import { useCart } from "@/store/cart";
import Price from "./Price";
import QuantityStepper from "./QuantityStepper";

export default function BuyBox({ products }: { products: Product[] }) {
  const [selectedId, setSelectedId] = useState(products[0].id);
  const [quantity, setQuantity] = useState(1);
  const { add, setOpen } = useCart();

  const product = products.find((p) => p.id === selectedId) ?? products[0];
  const available = product.in_stock ? Math.min(product.stock_quantity, MAX_QUANTITY_PER_ITEM) : 0;

  return (
    <div className="grid justify-items-start gap-5">
      {products.length > 1 && (
        <fieldset className="flex flex-wrap gap-2.5">
          <legend className="mb-2 text-sm">Choose a size</legend>
          {products.map((p) => (
            <label key={p.id} className="cursor-pointer rounded-[10px] border-[1.5px] border-milk px-4 py-2.5 font-mono text-sm has-checked:bg-milk has-checked:text-pine has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-turmeric">
              <input
                type="radio"
                name="product"
                className="sr-only"
                checked={p.id === product.id}
                onChange={() => {
                  setSelectedId(p.id);
                  setQuantity(1);
                }}
              />
              {p.size ?? p.name} · <span className="tabular-nums">{rupees(p.price)}</span>
            </label>
          ))}
        </fieldset>
      )}
      <p className="font-display text-5xl text-milk">
        <Price price={product.price} mrp={product.mrp} />
      </p>
      {available > 0 ? (
        <div className="flex flex-wrap items-center gap-3">
          <QuantityStepper value={Math.min(quantity, available)} max={available} label={product.name} onChange={setQuantity} />
          <button
            type="button"
            className={`${btn.milk} cursor-pointer`}
            onClick={() => {
              add(product, Math.min(quantity, available));
              setOpen(true);
            }}
          >
            Add to cart
          </button>
        </div>
      ) : (
        <p className="rounded-[10px] border-[1.5px] border-milk px-4 py-3 font-mono text-sm">Sold out. The next batch is on its way.</p>
      )}
    </div>
  );
}
