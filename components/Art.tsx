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
      className={`inline-block px-3.5 py-[5px] font-mono text-xs uppercase tracking-[0.14em] ${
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

/** Stylised Daily Nourish jar, used until real product photography is dropped into /public/assets. */
export function JarArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 400" className={className} role="img" aria-label="Daily Nourish 250g jar">
      <defs>
        <linearGradient id="jar-glass" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.18" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.82" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.4" />
        </linearGradient>
        <pattern id="powder" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="#eccf94" />
          <circle cx="2" cy="3" r="1" fill="#b98c48" />
          <circle cx="6" cy="6" r="0.8" fill="#f8e5b8" />
        </pattern>
      </defs>
      <rect x="34" y="8" width="192" height="46" rx="10" fill="#f4f6f2" stroke="#c9d3cf" />
      {[18, 26, 34, 42].map((y) => (
        <line key={y} x1="40" x2="220" y1={y} y2={y} stroke="#d5deda" strokeWidth="1.5" />
      ))}
      <rect x="26" y="52" width="208" height="336" rx="22" fill="url(#powder)" />
      <rect x="26" y="92" width="208" height="258" fill="#1f5f61" />
      <rect x="26" y="272" width="208" height="54" fill="#2ba3a8" />
      <ellipse cx="130" cy="288" rx="84" ry="14" fill="#fbf0d6" />
      <path d="M90 92 h80 v36 a8 8 0 0 1 -8 8 h-64 a8 8 0 0 1 -8 -8 Z" fill="#fff" />
      <g textAnchor="middle" fontFamily="var(--font-dm-sans)" fontWeight="700">
        <text x="130" y="115" fontSize="16" fill="#1b2a86">SRIVATS</text>
        <text x="130" y="128" fontSize="7" fill="#222">Wellness &amp; Lifestyle</text>
        <g fontSize="9" fill="#f4ee7a">
          <text x="62" y="156">Trans Fat</text>
          <text x="62" y="167">FREE</text>
          <text x="130" y="156">High</text>
          <text x="130" y="167">PROTEIN</text>
          <text x="198" y="156">High</text>
          <text x="198" y="167">FIBRE</text>
        </g>
      </g>
      <g textAnchor="middle" fontFamily="var(--font-permanent-marker)" fill="#fff">
        <text x="130" y="201" fontSize="24">DAILY</text>
        <text x="130" y="238" fontSize="36">NOURISH</text>
      </g>
      <path d="M102 272 q28 -38 56 0 z" fill="#f0c64f" />
      <path d="M95 270 h70 q-6 22 -35 22 t-35 -22 z" fill="#8a3219" />
      <rect x="58" y="304" width="144" height="46" rx="8" fill="#fbe6a9" />
      <path d="M58 330 v-18 a8 8 0 0 1 8 -8 h128 a8 8 0 0 1 8 8 v18 z" fill="#6d2416" />
      <g textAnchor="middle" fontFamily="var(--font-dm-sans)" fontWeight="700">
        <text x="130" y="315" fontSize="9.5" fill="#fff">Nuts, Seeds &amp;</text>
        <text x="130" y="326" fontSize="9.5" fill="#fff">Cereal Powder Mix</text>
        <text x="130" y="343" fontSize="7.5" fill="#3a1a10">With no preservatives</text>
      </g>
      <rect x="26" y="52" width="208" height="336" rx="22" fill="url(#jar-glass)" />
      <rect x="40" y="70" width="10" height="300" rx="5" fill="#fff" opacity="0.35" />
    </svg>
  );
}
