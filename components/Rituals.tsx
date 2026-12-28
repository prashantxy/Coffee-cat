"use client";

import { useRef } from "react";
import { gsap, CALM, MOVING, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Marker, Tag } from "./Art";

const STEPS = [
  { title: "With milk", body: "Add two spoons to a warm glass of milk and stir well. The classic.", fill: "#fff6dc" },
  { title: "With breakfast", body: "Sprinkle over oats, porridge or yogurt for a nutty, spiced finish.", fill: "#f6dfa4" },
  { title: "In smoothies", body: "Blend into smoothies or shakes for protein that doesn't taste like a lab.", fill: "#efc96a" },
  { title: "Delicious sweets", body: "Fold it into laddoos, halwa or barfi and make mouth-watering sweets at home.", fill: "#e0a93a" },
];

export default function Rituals() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const steps = gsap.utils.toArray<HTMLElement>(".js-ritual");
      const liquid = root.current!.querySelector<SVGRectElement>(".js-liquid")!;
      const media = gsap.matchMedia();
      media.add(CALM, () => {
        steps.forEach((s) => s.classList.add("is-active"));
        gsap.set(liquid, { attr: { y: 130 } });
      });
      media.add(MOVING, () => {
        const activate = (i: number) => {
          steps.forEach((s, j) => s.classList.toggle("is-active", j === i));
          gsap.to(liquid, { attr: { fill: STEPS[i].fill }, duration: 0.6, ease: "power2.out" });
        };

        // The tumbler fills as you scroll through the four rituals.
        const tl = gsap.timeline().fromTo(liquid, { attr: { y: 250 } }, { attr: { y: 100 }, ease: "none", duration: 1 });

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
      });
    },
    { scope: root },
  );

  return (
    <section
      id="rituals"
      ref={root}
      aria-labelledby="rituals-title"
      className="relative grid min-h-svh calm:min-h-0 grid-cols-[1.1fr_0.9fr] items-center gap-12 bg-teal px-[clamp(16px,4vw,56px)] py-[clamp(20px,6svh,64px)] text-cream max-md:grid-cols-1 max-md:content-center max-md:gap-3 max-md:py-5"
    >
      <div>
        <Tag tone="milk">How to use it</Tag>
        <h2 id="rituals-title" className="display-type mt-4 mb-7 text-[clamp(2rem,5.6vw,5.2rem)] text-cream max-md:mt-3 max-md:mb-4">
          Four ways to <Marker className="text-turmeric">stir it in.</Marker>
        </h2>
        <ol className="m-0 grid max-w-[560px] list-none gap-1.5 p-0">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className="js-ritual grid grid-cols-[48px_1fr] gap-3 rounded-2xl px-[18px] py-[min(16px,1.8svh)] opacity-60 transition-[opacity,background-color] duration-300 max-md:px-3 max-md:py-2 [&.is-active]:bg-milk/8 [&.is-active]:opacity-100"
            >
              <span className="pt-1.5 font-mono text-[13px] text-butter">0{i + 1}</span>
              <div>
                <h3 className="font-display text-[28px] leading-[1.1] uppercase max-md:text-[22px]">{s.title}</h3>
                {/* On a phone only the current step shows its text, so all four fit the screen. */}
                <p className="text-[15px] text-butter max-md:min-h-[2lh] max-md:[.js-ritual:not(.is-active)_&]:sr-only">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div aria-hidden="true" className="grid place-items-center max-md:-order-1">
        {/* A steel tumbler with the powder falling in */}
        <svg viewBox="0 0 320 320" className="w-[min(440px,100%)] overflow-visible max-md:h-[min(23svh,220px)] max-md:w-auto calm:max-md:h-[180px]">
          <defs>
            <clipPath id="tumbler-inside">
              <path d="M78 80 h164 l-20 196 h-124 Z" />
            </clipPath>
            <linearGradient id="steel" x1="0" x2="1">
              <stop offset="0" stopColor="#dfe8e6" />
              <stop offset="0.5" stopColor="#ffffff" />
              <stop offset="1" stopColor="#b9c9c7" />
            </linearGradient>
          </defs>
          <g fill="none" stroke="#f4c93c" strokeLinecap="round" className="animate-sift lite:animate-none">
            <path d="M160 -30 V200" strokeWidth="5" strokeDasharray="1 13" />
            <path d="M150 -20 V200" strokeWidth="4" strokeDasharray="1 27" />
            <path d="M171 -24 V200" strokeWidth="4" strokeDasharray="1 27" />
          </g>
          <g clipPath="url(#tumbler-inside)">
            <rect x="60" y="70" width="200" height="220" fill="#123f41" opacity="0.55" />
            <rect className="js-liquid" x="60" y="250" width="200" height="240" fill="#fff6dc" />
          </g>
          <path d="M78 80 h164 l-20 196 h-124 Z" fill="none" stroke="url(#steel)" strokeWidth="10" strokeLinejoin="round" />
          <rect x="66" y="70" width="188" height="14" rx="7" fill="url(#steel)" />
          <ellipse cx="160" cy="292" rx="118" ry="11" fill="#fbf0d6" />
        </svg>
      </div>
    </section>
  );
}
