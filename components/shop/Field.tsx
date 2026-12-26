import { useId, type ComponentProps, type ReactNode } from "react";
import { input } from "@/lib/ui";

export function Field({ label, hint, ...props }: { label: string; hint?: string } & ComponentProps<"input">) {
  const id = useId();
  const hintId = hint && id;
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-semibold">
        {label}
        {!props.required && <span className="font-normal text-ink/70"> (optional)</span>}
      </span>
      <input {...props} aria-describedby={hintId} className={input} />
      {hint && <span id={hintId} className="text-sm text-ink/70">{hint}</span>}
    </label>
  );
}

/** Always mounted, so screen readers announce the message when it appears. */
export function FormMessage({ children, tone = "error" }: { children: ReactNode; tone?: "error" | "success" }) {
  return (
    <div role={tone === "error" ? "alert" : "status"}>
      {children && (
        <p className={`rounded-[10px] px-3.5 py-2.5 text-sm ${tone === "error" ? "bg-[#fbe3dc] text-[#7a1f0c]" : "bg-[#e3ecd6] text-[#2f4a16]"}`}>
          {children}
        </p>
      )}
    </div>
  );
}
