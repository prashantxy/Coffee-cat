import { rupees } from "@/lib/format";
import { getProducts } from "@/lib/products";
import { LIST_PRICES } from "@/lib/store-config";

/** Uses the list prices when products cannot be loaded, so a price always shows. */
async function getPrices() {
  const products = await getProducts();
  return products.length > 0 ? products.map((p) => ({ size: p.size ?? p.name, price: p.price })) : LIST_PRICES;
}

/** One line for the bar at the top of the page: "250g ₹349 · 500g ₹559". */
export async function PriceLine() {
  const prices = await getPrices();
  return <>{prices.map(({ size, price }) => `${size} ${rupees(price)}`).join(" · ")}</>;
}

/** Every size with its price. */
export default async function PriceList({ className = "" }: { className?: string }) {
  const prices = await getPrices();
  return (
    <ul aria-label="Prices" className={`flex flex-wrap gap-x-7 gap-y-2 ${className}`}>
      {prices.map(({ size, price }) => (
        <li key={size} className="flex items-baseline gap-2">
          <span className="font-display text-4xl leading-none tabular-nums">{rupees(price)}</span>
          <span className="font-mono text-sm">{size}</span>
        </li>
      ))}
    </ul>
  );
}
