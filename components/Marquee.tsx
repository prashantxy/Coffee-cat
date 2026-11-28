import { Bean } from "./Art";

const ITEMS = ["High protein", "High fibre", "Trans fat free", "No preservatives", "Dadi's recipe", "Product of India"];

export default function Marquee() {
  const row = ITEMS.flatMap((t) => [t, "•"]);
  return (
    <div
      aria-label={ITEMS.join(", ")}
      className="relative z-[4] -mx-[2%] -mt-6 -rotate-[1.2deg] overflow-hidden border-y-2 border-espresso bg-caramel py-3.5 text-milk"
    >
      <div aria-hidden="true" className="flex w-max animate-marquee">
        {[0, 1].map((k) => (
          <div key={k} className="flex items-center gap-7 pr-7">
            {row.map((t, i) =>
              t === "•" ? (
                <Bean key={i} tone="dark" className="h-7 w-[22px] flex-none" />
              ) : (
                <span key={i} className="font-display text-[clamp(22px,3vw,34px)] whitespace-nowrap uppercase">
                  {t}
                </span>
              ),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
