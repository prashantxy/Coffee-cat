import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MAX_QUANTITY_PER_ITEM } from "@/lib/store-config";
import type { Product } from "@/lib/types";

export type CartProduct = Pick<Product, "id" | "name" | "slug" | "price" | "mrp" | "size" | "image_url">;
export type CartItem = { product: CartProduct; quantity: number };

type CartState = {
  items: CartItem[];
  isOpen: boolean;
  add: (product: CartProduct, quantity?: number) => void;
  remove: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
  setOpen: (isOpen: boolean) => void;
};

const clamp = (quantity: number) => Math.min(quantity, MAX_QUANTITY_PER_ITEM);

/** Prices here are for display only. The server re-reads them at checkout. */
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      add: (product, quantity = 1) =>
        set(({ items }) => {
          const current = items.find((item) => item.product.id === product.id)?.quantity ?? 0;
          const line = { product, quantity: clamp(current + quantity) };
          return {
            items: current
              ? items.map((item) => (item.product.id === product.id ? line : item))
              : [...items, line],
          };
        }),
      remove: (productId) => set(({ items }) => ({ items: items.filter((item) => item.product.id !== productId) })),
      setQuantity: (productId, quantity) =>
        set(({ items }) => ({
          items:
            quantity < 1
              ? items.filter((item) => item.product.id !== productId)
              : items.map((item) =>
                  item.product.id === productId ? { ...item, quantity: clamp(quantity) } : item,
                ),
        })),
      clear: () => set({ items: [] }),
      setOpen: (isOpen) => set({ isOpen }),
    }),
    { name: "daily-nourish-cart", partialize: ({ items }) => ({ items }) },
  ),
);

export const selectCount = (state: CartState) => state.items.reduce((sum, item) => sum + item.quantity, 0);
export const selectSubtotal = (state: CartState) =>
  state.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
