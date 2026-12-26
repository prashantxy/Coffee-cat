import { MAX_QUANTITY_PER_ITEM } from "@/lib/store-config";

const step = "grid size-11 cursor-pointer place-items-center text-lg font-bold disabled:cursor-not-allowed disabled:opacity-40";

export default function QuantityStepper({
  value,
  onChange,
  label,
  min = 1,
  max = MAX_QUANTITY_PER_ITEM,
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
  min?: number;
  max?: number;
}) {
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="inline-flex items-center rounded-[10px] border-[1.5px] border-current">
      <button type="button" className={step} aria-label="One less" disabled={value <= min} onClick={() => onChange(value - 1)}>
        −
      </button>
      <span aria-live="polite" className="min-w-8 text-center font-mono font-bold tabular-nums">{value}</span>
      <button type="button" className={step} aria-label="One more" disabled={value >= max} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}
