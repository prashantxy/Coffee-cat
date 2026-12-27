"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

type Chunk = { text: string; kind?: "mark" | "strike" };

const COPY: Chunk[] = [
  { text: "Our Dadi made this blend for us long before" },
  { text: "superfoods", kind: "strike" },
  { text: "were a thing. A mix of" },
  { text: "nuts, seeds & cereals", kind: "mark" },
  { text: "that was always part of our busy days. We've brought her recipe back," },
  { text: "made for the pace of life today.", kind: "mark" },
];

export default function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 65%", scrub: 0.6 },
      });
      tl.from(".js-word", { opacity: 0.12, stagger: 0.1, ease: "none", duration: 0.4 });
      // Highlights paint across line breaks because they are inline backgrounds.
      tl.from(".js-mark", { backgroundSize: "0% 100%", stagger: 1.6, ease: "power2.out", duration: 0.9 }, 1.0);
      tl.from(".js-strike", { backgroundSize: "0% 100%", ease: "power2.out", duration: 0.5 }, 0.55);
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-label="Our story"
      className="mx-auto max-w-[1280px] px-[clamp(16px,4vw,56px)] pt-[clamp(80px,14vh,160px)] pb-[clamp(60px,10vh,120px)] text-center"
    >
      <p className="mb-7 font-mono text-[13px] uppercase tracking-[0.18em] text-turmeric">A recipe from our Dadi</p>
      <p className="font-display text-[clamp(2rem,4.6vw,4.4rem)] leading-[1.12] tracking-[0.01em] uppercase [text-wrap:balance]">
        {COPY.map((chunk, ci) => {
          const words = chunk.text.split(" ").map((w, wi) => (
            <span className="js-word" key={wi}>
              {w}{" "}
            </span>
          ));
          if (!chunk.kind) return <span key={ci}>{words}</span>;
          return (
            <span key={ci} className={chunk.kind === "mark" ? "js-mark mark-brush" : "js-strike strike-brush"}>
              {words}
            </span>
          );
        })}
      </p>
    </section>
  );
}
