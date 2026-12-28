import { STORE } from "@/lib/store-config";
import { getProducts } from "@/lib/products";
import { btn } from "@/lib/ui";
import BuyBox from "./BuyBox";
import PriceList from "./PriceList";

/** Price and add to cart. Falls back to ordering by email while no product is on sale. */
export default async function ProductOffer() {
  const products = await getProducts();
  if (products.length > 0) return <BuyBox products={products} />;
  return (
    <div className="grid justify-items-start gap-5">
      <PriceList className="text-milk" />
      <a href={`mailto:${STORE.supportEmail}?subject=Order%20Daily%20Nourish`} className={btn.milk}>
        Order by email
      </a>
    </div>
  );
}
