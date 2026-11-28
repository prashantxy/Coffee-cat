"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { Marker, Tag } from "./Art";

const INGREDIENTS = [
  { name: "Roasted bengal gram", pct: "22%" },
  { name: "Oats", pct: "9%" },
  { name: "Almonds" },
  { name: "Pumpkin seeds" },
  { name: "Cashew nuts" },
  { name: "Watermelon seeds" },
  { name: "Sunflower seeds" },
  { name: "Sucrose" },
  { name: "White sesame seeds" },
  { name: "Pistachios" },
  { name: "Cardamom", spice: true },
  { name: "Cinnamon", spice: true },
  { name: "Dry ginger", spice: true },
  { name: "Nutmeg", spice: true },
];

export default function Ingredients() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // Chips tumble into the jar like a scoop being poured.
      gsap.from(".js-chip", {
        y: () => gsap.utils.random(-260, -120),
        x: () => gsap.utils.random(-60, 60),
        rotate: () => gsap.utils.random(-40, 40),
        opacity: 0,
        duration: 1.1,
        ease: "bounce.out",
        stagger: { each: 0.05, from: "random" },
        scrollTrigger: { trigger: ".js-jar", start: "top 75%", once: true },
      });
      gsap.from(".js-bar > span", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.15,
        scrollTrigger: { trigger: ".js-bar", start: "top 85%", once: true },
      });
    },
    { scope: root },
  );

  const seg = "flex items-center overflow-hidden px-2.5 whitespace-nowrap";

  return (
    <section
      ref={root}
      aria-labelledby="ing-title"
      className="mx-auto grid max-w-[1440px] grid-cols-[1fr_1.1fr] items-start gap-x-16 gap-y-12 px-[clamp(16px,4vw,56px)] pt-[clamp(90px,14vh,150px)] pb-[100px] max-md:grid-cols-1"
    >
      <div className="grid justify-items-start gap-5">
        <Tag>Ingredients</Tag>
        <h2 id="ing-title" className="display-type text-espresso">
          What&apos;s <Marker>in the jar.</Marker>
        </h2>
        <p className="max-w-[44ch]">
          Fourteen things you can pronounce. Roasted, ground and blended into a fine powder that
          dissolves into milk without a fight.
        </p>
        <div
          role="img"
          aria-label="Roasted bengal gram 22%, oats 9%, nuts, seeds and spices 69%"
          className="js-bar flex h-[46px] w-full overflow-hidden rounded-xl font-mono text-[11px] uppercase tracking-[0.06em] shadow-[0_0_0_1.5px_var(--color-espresso)]"
        >
          <span className={`${seg} basis-[22%] bg-espresso text-milk`}>Gram 22%</span>
          <span className={`${seg} basis-[9%] bg-caramel text-milk`}>Oats</span>
          <span className={`${seg} basis-[69%] bg-latte`}>Nuts, seeds &amp; spices</span>
        </div>
      </div>

      <ul className="js-jar m-0 flex min-h-[420px] list-none flex-wrap content-end gap-2.5 rounded-[40px_40px_56px_56px] bg-[linear-gradient(180deg,transparent,color-mix(in_oklab,var(--color-latte)_70%,transparent))] px-7 py-9 shadow-[inset_0_0_0_2px_rgb(36_22_14/0.25)]">
        {INGREDIENTS.map((it) => (
          <li
            key={it.name}
            className={`js-chip inline-flex items-center gap-2.5 rounded-full px-[18px] py-2.5 text-[15px] font-semibold shadow-[0_0_0_1.5px_var(--color-espresso),2px_3px_0_1.5px_var(--color-espresso)] ${
              it.spice ? "bg-caramel text-milk" : "bg-milk"
            }`}
          >
            {it.name}
            {it.pct && <b className="rounded-full bg-espresso px-2 py-0.5 font-mono text-xs text-milk">{it.pct}</b>}
          </li>
        ))}
      </ul>

      <p className="col-span-full font-mono text-[13px] text-coffee">
        <strong>Allergens:</strong> contains oats, almonds, cashew nuts, pistachios and sesame seeds.
      </p>
    </section>
  );
}
