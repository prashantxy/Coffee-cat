import type { Metadata } from "next";
import { Suspense } from "react";
import CheckoutForm from "@/components/shop/CheckoutForm";
import Loading from "@/components/shop/Loading";
import { requireUser } from "@/lib/guards";
import { getMyOrders } from "@/lib/order-queries";
import { getProducts } from "@/lib/products";
import { pageTitle } from "@/lib/ui";

export const metadata: Metadata = { title: "Checkout | Daily Nourish" };

async function Checkout() {
  const user = await requireUser("/checkout");
  const [products, [lastOrder]] = await Promise.all([getProducts(), getMyOrders(1)]);
  const address = lastOrder?.shipping_address ?? { full_name: user.user_metadata.full_name };
  return <CheckoutForm email={user.email ?? ""} address={address} products={products} />;
}

export default function CheckoutPage() {
  return (
    <div className="grid gap-8">
      <h1 className={pageTitle}>Checkout</h1>
      <Suspense fallback={<Loading />}><Checkout /></Suspense>
    </div>
  );
}
