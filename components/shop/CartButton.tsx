"use client";

import { btn } from "@/lib/ui";
import { selectCount, useCart } from "@/store/cart";

export default function CartButton() {
  const count = useCart(selectCount);
  const setOpen = useCart((state) => state.setOpen);
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label={count ? `Open cart, ${count} ${count === 1 ? "item" : "items"}` : "Open cart"}
      className={`${btn.icon} relative cursor-pointer`}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      {count > 0 && (
        <span className="absolute -top-2 -right-2 grid min-w-6 place-items-center rounded-full bg-espresso px-1.5 text-xs leading-6 text-milk tabular-nums">
          {count}
        </span>
      )}
    </button>
  );
}
