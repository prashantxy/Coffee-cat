import { rupees } from "@/lib/format";

/** The MRP is only shown when it is higher than the price. */
export default function Price({ price, mrp }: { price: number; mrp: number | null }) {
  return (
    <span className="tabular-nums">
      {rupees(price)}
      {mrp !== null && mrp > price && (
        <s className="ml-2.5 text-[0.55em] opacity-75">
          <span className="sr-only">MRP </span>
          {rupees(mrp)}
        </s>
      )}
    </span>
  );
}
