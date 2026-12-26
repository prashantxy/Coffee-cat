import { Suspense } from "react";
import ProductForm from "@/components/admin/ProductForm";
import Loading from "@/components/shop/Loading";
import { requireAdminPage } from "@/lib/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Product } from "@/lib/types";

async function Products() {
  await requireAdminPage("/admin/products");
  const { data, error } = await createAdminClient().from("products").select("*").order("created_at");
  if (error) throw error;
  return <div className="grid gap-5">{(data as Product[]).map((product) => <ProductForm key={product.id} product={product} />)}</div>;
}

export default function AdminProductsPage() {
  return <Suspense fallback={<Loading />}><Products /></Suspense>;
}
