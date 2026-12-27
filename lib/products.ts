import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { requireEnv } from "./env";
import type { Product } from "./types";

export const PRODUCTS_TAG = "products";

async function loadProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PRODUCTS_TAG);
  const db = createClient(requireEnv("NEXT_PUBLIC_SUPABASE_URL"), requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"), {
    auth: { persistSession: false },
  });
  const { data, error } = await db
    .from("products")
    .select("id, name, slug, price, mrp, size, image_url, in_stock, stock_quantity, is_active")
    .eq("is_active", true)
    .order("price")
    .abortSignal(AbortSignal.timeout(4_000)); // Without this, one stuck request blocks the shop for everyone.
  if (error) throw new Error(error.message);
  return data;
}

/** Products on sale. Empty when the store is not set up or the database is down, so the page still renders. */
export async function getProducts(): Promise<Product[]> {
  await connection();
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return [];
  try {
    return await loadProducts();
  } catch (error) {
    console.error("[products]", error);
    return [];
  }
}
