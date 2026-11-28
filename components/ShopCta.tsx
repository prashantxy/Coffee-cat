"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { btn } from "@/lib/ui";
import ShaderCanvas from "./ShaderCanvas";
import AssetImage from "./AssetImage";
import { JarArt, Marker, Tag } from "./Art";

export default function ShopCta() {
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
      className="relative grid min-h-svh items-center overflow-hidden bg-espresso text-milk"
    >
      <ShaderCanvas variant="pour" className="absolute inset-0 block size-full" label="Slow-moving coffee and milk swirl" />
      <div className="relative mx-auto grid w-full max-w-[1440px] grid-cols-[1.1fr_0.9fr] items-center gap-12 px-[clamp(16px,4vw,56px)] py-[100px] max-md:grid-cols-1">
        <div className="js-copy grid justify-items-start gap-[22px]">
          <Tag>Shop</Tag>
          <h2 id="shop-title" className="display-type text-milk">
            Your daily cup, <Marker className="text-latte">upgraded.</Marker>
          </h2>
          <p className="max-w-[46ch] text-latte">
            Daily Nourish · Nuts, Seeds &amp; Cereal Powder Mix. A wholesome blend with no
            preservatives. Net weight 250g, 10 serves.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="mailto:care.vdn@gmail.com?subject=Order%20Daily%20Nourish" className={btn.milk}>
              Order a jar
            </a>
            <a href="https://srivats.life" className={btn.ghostMilk}>
              Visit srivats.life →
            </a>
          </div>
        </div>

        <div className="relative grid place-items-center">
          {/* Rotating discount badge */}
          <div
            aria-label="Get 5% off now"
            className="absolute -top-[6%] left-0 z-[2] grid aspect-square w-[150px] -rotate-12 place-items-center rounded-full bg-caramel text-milk max-md:w-[110px]"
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
          <AssetImage
            src="/assets/flyer.png"
            alt="Daily Nourish jar with its wholesome blend"
            className="js-jar w-[min(440px,90%)] rounded-3xl outline outline-1 outline-white/10 drop-shadow-[0_40px_50px_rgb(0_0_0/0.5)]"
            fallback={<JarArt className="js-jar h-auto w-[min(360px,80%)] drop-shadow-[0_40px_50px_rgb(0_0_0/0.5)]" />}
          />
        </div>
      </div>
    </section>
  );
}
