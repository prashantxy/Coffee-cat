"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { JarArt } from "@/components/Art";
import { rupees } from "@/lib/format";
import { btn } from "@/lib/ui";
import { selectSubtotal, useCart } from "@/store/cart";
import QuantityStepper from "./QuantityStepper";

/** A native modal dialog, so focus trapping and Escape come from the browser. */
export default function CartDrawer() {
  const dialog = useRef<HTMLDialogElement>(null);
  const { items, isOpen, setOpen, setQuantity, remove } = useCart();
  const subtotal = useCart(selectSubtotal);

  useEffect(() => {
    if (isOpen && !dialog.current?.open) dialog.current?.showModal();
    if (!isOpen) dialog.current?.close();
  }, [isOpen]);

  const close = () => setOpen(false);

  return (
    <dialog
      ref={dialog}
      onClose={close}
      onClick={(event) => event.target === dialog.current && close()}
      aria-labelledby="cart-title"
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-[440px] translate-x-full bg-cream text-ink transition-[translate,display,overlay] duration-300 ease-out-strong transition-discrete backdrop:bg-ink/60 open:translate-x-0 motion-reduce:transition-none starting:open:translate-x-full"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b-[1.5px] border-espresso px-5 py-4">
          <h2 id="cart-title" className="font-display text-3xl uppercase">Your cart</h2>
          <button type="button" onClick={close} aria-label="Close cart" className={`${btn.icon} cursor-pointer`}>✕</button>
        </div>

        {items.length === 0 ? (
          <div className="grid flex-1 content-center justify-items-center gap-5 p-6 text-center">
            <p>Your cart is empty.</p>
            <Link href="/#shop" onClick={close} className={btn.solid}>Shop the blend</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-espresso/20 overflow-y-auto overscroll-contain px-5">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex gap-4 py-5">
                  <div className="grid w-16 shrink-0 place-items-center">
                    {product.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={product.image_url} alt="" className="w-full rounded-lg" />
                    ) : (
                      <JarArt className="h-20 w-auto" />
                    )}
                  </div>
                  <div className="grid flex-1 gap-2.5">
                    <div className="flex justify-between gap-3">
                      <p className="font-semibold">
                        {product.name}
                        {product.size && <span className="block text-sm font-normal text-ink/70">{product.size}</span>}
                      </p>
                      <p className="font-semibold tabular-nums">{rupees(product.price * quantity)}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <QuantityStepper value={quantity} label={product.name} onChange={(value) => setQuantity(product.id, value)} />
                      <button
                        type="button"
                        onClick={() => remove(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="min-h-11 cursor-pointer px-2 text-sm underline underline-offset-4"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="grid gap-3 border-t-[1.5px] border-espresso p-5">
              <p className="flex justify-between text-lg font-bold">
                <span>Subtotal</span>
                <span className="tabular-nums">{rupees(subtotal)}</span>
              </p>
              <p className="text-sm text-ink/70">Coupons and shipping are worked out at checkout.</p>
              <Link href="/checkout" onClick={close} className={btn.solid}>Checkout</Link>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
