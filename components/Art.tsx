import type { CSSProperties, ReactNode } from "react";

export type PulseKind = "split" | "whole" | "almond" | "pumpkin";

const PULSES: Record<PulseKind, { fill: string; shape: string; detail: string }> = {
  // Split bengal gram (chana dal), seen from its flat side
  split: { fill: "#efb83a", shape: "M30 12 C48 12 56 26 55 42 C54 58 44 68 30 68 C16 68 6 58 5 42 C4 26 12 12 30 12Z", detail: "M30 20 C22 32 22 48 30 60" },
  // Whole roasted gram, with its little beak
  whole: { fill: "#c98f45", shape: "M30 6 C35 13 55 18 55 42 C55 60 44 72 30 72 C16 72 5 60 5 42 C5 18 25 13 30 6Z", detail: "M30 16 C27 30 31 44 30 58" },
  almond: { fill: "#95522a", shape: "M30 4 C44 18 52 36 50 52 C48 68 40 76 30 76 C20 76 12 68 10 52 C8 36 16 18 30 4Z", detail: "M22 30 C19 44 20 56 24 66 M38 30 C41 44 40 56 36 66 M30 22 V68" },
  pumpkin: { fill: "#7f9a4a", shape: "M30 4 C42 16 49 34 48 50 C47 66 40 76 30 76 C20 76 13 66 12 50 C11 34 18 16 30 4Z", detail: "M30 16 C20 28 18 52 30 68 C42 52 40 28 30 16" },
};

/** A drawn gram, nut or seed. Only ingredients that are really in the blend. */
export function Pulse({ className, style, kind = "split" }: { className?: string; style?: CSSProperties; kind?: PulseKind }) {
  const { fill, shape, detail } = PULSES[kind];
  return (
    <svg viewBox="0 0 60 80" className={className} style={style} aria-hidden="true">
      <defs>
        <radialGradient id={`pulse-${kind}`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#3a1a10" stopOpacity="0.35" />
        </radialGradient>
      </defs>
      <path d={shape} fill={fill} />
      <path d={shape} fill={`url(#pulse-${kind})`} />
      <path d={detail} fill="none" stroke="#3a1a10" strokeWidth="2.5" strokeLinecap="round" opacity="0.35" />
    </svg>
  );
}

// Deterministic wobble so server and client render the same edge.
const TORN_PATH = (() => {
  const step = 48;
  let d = "M0 48 L0 22";
  for (let x = step; x <= 1440; x += step) {
    const y = 22 + Math.sin(x * 0.013) * 7 + Math.sin(x * 0.051) * 4;
    const cx = x - step / 2;
    const cy = 22 + Math.sin(cx * 0.029) * 9;
    d += ` Q${cx} ${cy.toFixed(1)} ${x} ${y.toFixed(1)}`;
  }
  return d + " L1440 48 Z";
})();

/** Rough paper edge between sections. `fill` is the colour of the section it belongs to. */
export function TornEdge({ fill, position }: { fill: string; position: "top" | "bottom" }) {
  return (
    <svg
      className={`pointer-events-none absolute left-0 z-[2] block h-12 w-full ${
        position === "top" ? "-top-[47px]" : "-bottom-px"
      }`}
      viewBox="0 0 1440 48"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path fill={fill} d={TORN_PATH} />
    </svg>
  );
}

export function Tag({ children, tone = "maroon" }: { children: ReactNode; tone?: "maroon" | "milk" }) {
  return (
    <span
      className={`inline-block whitespace-nowrap px-3.5 py-[5px] font-mono text-xs uppercase tracking-[0.14em] ${
        tone === "maroon"
          ? "-rotate-[1.5deg] rounded-[4px_10px_6px_12px] bg-maroon text-milk"
          : "rounded bg-butter text-pine"
      }`}
    >
      {children}
    </span>
  );
}

/** Brush-marker accent words. */
export function Marker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`marker ${className}`}>{children}</span>;
}

/** Photo of the jar with its background removed. */
export function JarArt({ size = "500", className = "", lazy = false }: { size?: "250" | "500"; className?: string; lazy?: boolean }) {
  const [width, height] = size === "500" ? [654, 1400] : [442, 945];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/assets/jar-${size}.webp`} alt={`Daily Nourish ${size}g jar`} width={width} height={height} loading={lazy ? "lazy" : undefined} className={`object-contain ${className}`} />
  );
}

const GRAINS = [
  { kind: "split", place: "top-[12%] left-[14%] w-9 -rotate-30" },
  { kind: "almond", place: "top-[8%] right-[16%] w-10 rotate-30" },
  { kind: "pumpkin", place: "top-[42%] left-[6%] w-7 rotate-12" },
  { kind: "whole", place: "top-[46%] right-[7%] w-9 rotate-20" },
  { kind: "almond", place: "bottom-[14%] left-[15%] w-10 -rotate-45" },
  { kind: "split", place: "bottom-[10%] right-[15%] w-9 rotate-45" },
] as const;

/** The jar with grains around it. Phones show this in place of the 3D scenes. */
export function JarStill({ className = "", lazy = true }: { className?: string; lazy?: boolean }) {
  return (
    <div className={`relative ${className}`}>
      {GRAINS.map(({ kind, place }) => <Pulse key={place} kind={kind} className={`absolute ${place}`} />)}
      <JarArt lazy={lazy} className="absolute inset-0 m-auto h-full w-auto" />
    </div>
  );
}

/** Both sizes standing side by side. Set the height on the wrapper. */
export function JarPair({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-end justify-center gap-[5%] ${className}`}>
      <JarArt lazy size="500" className="h-full w-auto min-w-0 object-bottom" />
      <JarArt lazy size="250" className="h-[80%] w-auto min-w-0 object-bottom" />
    </div>
  );
}
