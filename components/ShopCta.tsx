"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import ShaderCanvas from "./ShaderCanvas";
import { JarPair, Marker, Tag } from "./Art";

/** children: the price and add to cart, loaded on the server. */
export default function ShopCta({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".js-jar", {
        yPercent: 40,
        rotate: 8,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: true },
      });
      gsap.from(".js-copy > *", {
        y: 40,
        opacity: 0,
        stagger: 0.08,
        duration: 1,
        ease: "expo.out",
        scrollTrigger: { trigger: root.current, start: "top 60%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section
      id="shop"
      ref={root}
      aria-labelledby="shop-title"
      className="relative grid min-h-svh items-center overflow-hidden bg-pine text-milk"
    >
      <ShaderCanvas className="absolute inset-0 block size-full" label="Golden powder drifting across deep teal" />
      <div className="relative mx-auto grid w-full max-w-[1440px] grid-cols-[1.1fr_0.9fr] items-center gap-12 px-[clamp(16px,4vw,56px)] py-[100px] max-md:py-16 max-md:grid-cols-1">
        <div className="js-copy grid min-w-0 justify-items-start gap-[22px]">
          <Tag>Shop</Tag>
          <h2 id="shop-title" className="display-type text-milk">
            Your mornings, <Marker className="text-turmeric">upgraded.</Marker>
          </h2>
          <p className="max-w-[46ch] text-pretty text-butter">
            Daily Nourish · Nuts, Seeds &amp; Cereal Powder Mix. A wholesome blend with no
            preservatives. 250g makes 10 serves, 500g makes 20.
          </p>
          {/* GSAP animates this wrapper, because the price inside streams in and hydrates later. */}
          <div>{children}</div>
          <a href="https://srivats.life" className="py-2.5 font-mono text-sm underline underline-offset-4">
            Visit srivats.life →
          </a>
        </div>

        <div className="relative grid min-w-0 grid-cols-[minmax(0,1fr)] place-items-center">
          {/* Rotating discount badge */}
          <div
            aria-label="Get 5% off now"
            className="absolute -top-[6%] left-0 z-[2] grid aspect-square w-[150px] -rotate-12 place-items-center rounded-full bg-maroon text-milk max-md:w-[110px]"
          >
            <svg viewBox="0 0 200 200" aria-hidden="true" className="absolute inset-0 animate-spin-slow">
              <defs>
                <path id="badge-circle" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0" />
              </defs>
              <text className="fill-milk font-mono text-[15px] font-bold tracking-[0.14em]">
                <textPath href="#badge-circle">GET 5% OFF NOW • GET 5% OFF NOW • </textPath>
              </text>
            </svg>
            <span className="font-display text-[38px] max-md:text-[28px]">5%</span>
          </div>
          <JarPair className="js-jar will-change-transform h-[min(600px,72svh,44vw)] w-full drop-shadow-[0_30px_36px_rgb(0_0_0/0.45)] max-md:h-[min(420px,60svh)]" />
        </div>
      </div>
    </section>
  );
}
