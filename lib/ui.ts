/** Shared Tailwind class recipes. Kept as strings so server and client components can both use them. */

// Size (padding/min-height) lives in each variant so no two utilities fight over the same property.
const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-[10px] font-mono text-sm font-bold uppercase tracking-[0.08em] no-underline transition-[transform,background-color,color] duration-200 ease-out-strong active:scale-[0.96]";
const btnSize = "min-h-12 px-[26px]";

export const btn = {
  solid: `${btnBase} ${btnSize} bg-pine text-milk hover:bg-teal`,
  ghost: `${btnBase} ${btnSize} border-[1.5px] border-pine text-pine hover:bg-pine hover:text-milk`,
  milk: `${btnBase} ${btnSize} bg-milk text-pine hover:bg-butter`,
  ghostMilk: `${btnBase} ${btnSize} border-[1.5px] border-milk text-milk hover:bg-milk hover:text-pine`,
  pill: `${btnBase} min-h-11 bg-maroon px-[18px] text-milk shadow-[0_0_0_2px_var(--color-pine),3px_3px_0_2px_var(--color-pine)] max-[520px]:px-3`,
  icon: `${btnBase} size-[46px] bg-milk text-pine shadow-[0_0_0_1.5px_var(--color-pine)]`,
};

export const linkArrow =
  "group self-start border-b-2 border-maroon pb-[3px] font-mono text-[13px] uppercase tracking-[0.1em] no-underline";

export const input =
  "min-h-12 w-full rounded-[10px] border-[1.5px] border-pine/50 bg-milk px-3.5 py-2.5 text-base text-ink placeholder:text-ink/50 focus-visible:border-pine";

export const card = "rounded-2xl bg-milk p-6 shadow-[0_0_0_1.5px_var(--color-pine)] max-[520px]:p-4";

export const pageTitle = "font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-none uppercase text-pine";
