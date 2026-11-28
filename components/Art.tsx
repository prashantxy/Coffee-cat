import type { CSSProperties, ReactNode } from "react";

export function Bean({
  className,
  style,
  tone = "roast",
}: {
  className?: string;
  style?: CSSProperties;
  tone?: "roast" | "light" | "dark";
}) {
  const fill = { roast: "#6B3E22", light: "#A8703F", dark: "#3A2214" }[tone];
  return (
    <svg viewBox="0 0 60 80" className={className} style={style} aria-hidden="true">
      <defs>
        <radialGradient id={`bean-${tone}`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </radialGradient>
      </defs>
      <ellipse cx="30" cy="40" rx="26" ry="36" fill={fill} />
      <ellipse cx="30" cy="40" rx="26" ry="36" fill={`url(#bean-${tone})`} />
      <path
        d="M30 6 C 18 22, 42 34, 30 50 S 24 68, 30 74"
        fill="none"
        stroke="#1A100A"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.75"
      />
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

export function Tag({ children, tone = "caramel" }: { children: ReactNode; tone?: "caramel" | "milk" }) {
  return (
    <span
      className={`inline-block px-3.5 py-[5px] font-mono text-xs uppercase tracking-[0.14em] ${
        tone === "caramel"
          ? "-rotate-[1.5deg] rounded-[4px_10px_6px_12px] bg-caramel text-milk"
          : "rounded bg-latte text-espresso"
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
          <rect width="8" height="8" fill="#E2CFAE" />
          <circle cx="2" cy="3" r="1" fill="#C9AD82" />
          <circle cx="6" cy="6" r="0.8" fill="#F3E7D2" />
        </pattern>
      </defs>
      <rect x="34" y="8" width="192" height="46" rx="10" fill="#F2EBE1" stroke="#CDBFAE" />
      {[18, 26, 34, 42].map((y) => (
        <line key={y} x1="40" x2="220" y1={y} y2={y} stroke="#D9CCBB" strokeWidth="1.5" />
      ))}
      <rect x="26" y="52" width="208" height="336" rx="22" fill="url(#powder)" />
      <rect x="26" y="52" width="208" height="70" rx="22" fill="#F7F1E8" opacity="0.7" />
      <rect x="26" y="118" width="208" height="232" fill="#24160E" />
      <rect x="92" y="130" width="76" height="44" rx="6" fill="#F5EDE1" />
      <text x="130" y="157" textAnchor="middle" fontFamily="var(--font-anton)" fontSize="15" fill="#24160E" letterSpacing="2">
        SRIVATS
      </text>
      <text x="130" y="210" textAnchor="middle" fontFamily="var(--font-permanent-marker)" fontSize="20" fill="#F5EDE1">
        DAILY
      </text>
      <text x="130" y="246" textAnchor="middle" fontFamily="var(--font-permanent-marker)" fontSize="32" fill="#F5EDE1">
        NOURISH
      </text>
      <ellipse cx="130" cy="282" rx="34" ry="10" fill="#6B3E22" />
      <path d="M100 280 q30 -26 60 0 z" fill="#E3C27A" />
      <rect x="56" y="304" width="148" height="34" rx="6" fill="#B8733A" />
      <text x="130" y="325" textAnchor="middle" fontFamily="var(--font-space-mono)" fontSize="9.5" fill="#FFFBF5" letterSpacing="0.5">
        NUTS, SEEDS &amp; CEREAL MIX
      </text>
      <rect x="26" y="52" width="208" height="336" rx="22" fill="url(#jar-glass)" />
      <rect x="40" y="70" width="10" height="300" rx="5" fill="#fff" opacity="0.35" />
    </svg>
  );
}
