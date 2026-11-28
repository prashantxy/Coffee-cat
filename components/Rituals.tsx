"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { Marker, Tag } from "./Art";

const STEPS = [
  { title: "With milk", body: "Add two spoons to a warm cup of milk and stir well. The classic.", fill: "#E9D9C3" },
  { title: "With breakfast", body: "Sprinkle over oats, porridge or yogurt for a nutty, spiced finish.", fill: "#D4B48C" },
  { title: "In smoothies", body: "Blend into smoothies or shakes for protein that doesn't taste like a lab.", fill: "#B8875A" },
  { title: "Delicious sweets", body: "Fold it into laddoos, halwa or barfi and make mouth-watering sweets at home.", fill: "#8A5632" },
];

const steam = "fill-none stroke-latte stroke-[4] [stroke-linecap:round] [stroke-dasharray:60] animate-steam";

export default function Rituals() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const steps = gsap.utils.toArray<HTMLElement>(".js-ritual");
      if (prefersReducedMotion()) {
        steps.forEach((s) => s.classList.add("is-active"));
        return;
      }
      const liquid = root.current!.querySelector<SVGRectElement>(".js-liquid")!;
      const activate = (i: number) => {
        steps.forEach((s, j) => s.classList.toggle("is-active", j === i));
        gsap.to(liquid, { attr: { fill: STEPS[i].fill }, duration: 0.6, ease: "power2.out" });
      };

      // The mug fills as you scroll through the four rituals.
      const tl = gsap.timeline().fromTo(liquid, { attr: { y: 230 } }, { attr: { y: 70 }, ease: "none", duration: 1 });

      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: () => `+=${window.innerHeight * 2.2}`,
        pin: true,
        scrub: 0.6,
        animation: tl,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const i = Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length));
          if (!steps[i].classList.contains("is-active")) activate(i);
        },
      });
      activate(0);
    },
    { scope: root },
  );

  return (
    <section
      id="rituals"
      ref={root}
      aria-labelledby="rituals-title"
      className="relative grid min-h-svh grid-cols-[1.1fr_0.9fr] items-center gap-12 bg-coffee px-[clamp(16px,4vw,56px)] py-16 text-cream max-md:grid-cols-1 max-md:content-center max-md:gap-3"
    >
      <div>
        <Tag tone="milk">How to use it</Tag>
        <h2 id="rituals-title" className="display-type mt-4 mb-7 text-[clamp(2.4rem,5.6vw,5.2rem)] text-cream max-md:mt-3 max-md:mb-4">
          Four ways to <Marker className="text-latte">stir it in.</Marker>
        </h2>
        <ol className="m-0 grid max-w-[560px] list-none gap-1.5 p-0">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className="js-ritual grid grid-cols-[48px_1fr] gap-3 rounded-2xl px-[18px] py-4 opacity-45 transition-[opacity,background-color] duration-300 max-md:px-3 max-md:py-2.5 [&.is-active]:bg-milk/8 [&.is-active]:opacity-100"
            >
              <span className="pt-1.5 font-mono text-[13px] text-latte">0{i + 1}</span>
              <div>
                <h3 className="font-display text-[28px] leading-[1.1] uppercase max-md:text-[22px]">{s.title}</h3>
                <p className="text-[15px] text-latte">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div aria-hidden="true" className="grid place-items-center max-md:-order-1">
        <svg viewBox="0 0 320 300" className="w-[min(440px,100%)] overflow-visible max-md:w-[min(220px,60%)]">
          <defs>
            <clipPath id="mug-inside">
              <path d="M60 70 h170 l-14 170 a24 24 0 0 1 -24 22 h-94 a24 24 0 0 1 -24 -22 Z" />
            </clipPath>
          </defs>
          <g>
            <path className={steam} d="M110 50 c-12 -16 12 -24 0 -44" />
            <path className={`${steam} [animation-delay:-1s]`} d="M145 50 c-12 -16 12 -24 0 -44" />
            <path className={`${steam} [animation-delay:-2s]`} d="M180 50 c-12 -16 12 -24 0 -44" />
          </g>
          <path d="M230 105 h22 a34 34 0 0 1 0 68 h-30" fill="none" stroke="#FFFBF5" strokeWidth="16" strokeLinecap="round" />
          <g clipPath="url(#mug-inside)">
            <rect x="50" y="60" width="200" height="220" fill="#3A2214" />
            <rect className="js-liquid" x="50" y="230" width="200" height="220" fill="#E9D9C3" />
          </g>
          <path
            d="M60 70 h170 l-14 170 a24 24 0 0 1 -24 22 h-94 a24 24 0 0 1 -24 -22 Z"
            fill="none"
            stroke="#FFFBF5"
            strokeWidth="10"
            strokeLinejoin="round"
          />
          <ellipse cx="150" cy="282" rx="128" ry="12" fill="#FFFBF5" opacity="0.9" />
        </svg>
      </div>
    </section>
  );
}
