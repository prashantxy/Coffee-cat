"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { btn } from "@/lib/ui";
import ShaderCanvas from "./ShaderCanvas";
import { Bean, Marker, Tag } from "./Art";

const BEANS = [
  { x: "8%", y: "14%", s: 54, r: -30, speed: 1.4, tone: "roast" },
  { x: "17%", y: "6%", s: 38, r: 40, speed: 0.8, tone: "light" },
  { x: "3%", y: "40%", s: 30, r: 10, speed: 1.8, tone: "dark" },
  { x: "44%", y: "8%", s: 34, r: 70, speed: 1.1, tone: "light" },
  { x: "52%", y: "78%", s: 46, r: -60, speed: 1.6, tone: "roast" },
  { x: "92%", y: "12%", s: 40, r: 20, speed: 1.2, tone: "dark" },
  { x: "88%", y: "70%", s: 58, r: -15, speed: 2, tone: "roast" },
  { x: "70%", y: "92%", s: 28, r: 50, speed: 0.9, tone: "light" },
] as const;

const steamPath = "fill-none stroke-coffee stroke-[3] [stroke-dasharray:160] [stroke-linecap:round] animate-steam";

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const intro = gsap.timeline({ defaults: { ease: "expo.out", duration: 1.2 } });
      intro
        .from(".js-line > span", { yPercent: 110, stagger: 0.12 })
        .from(".js-fade", { y: 20, opacity: 0, stagger: 0.08, duration: 0.9 }, 0.35)
        .from(".js-cup", { scale: 0.86, rotate: -12, opacity: 0, duration: 1.6 }, 0.1)
        .from(".js-bean", { y: -60, opacity: 0, rotate: "+=90", stagger: 0.05, duration: 1.4 }, 0.2);

      const scrub = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      // Parallax: each bean drifts at its own speed; the cup sinks and turns like a saucer lifted away.
      gsap.utils.toArray<HTMLElement>(".js-bean").forEach((el) => {
        const speed = Number(el.dataset.speed);
        gsap.to(el, {
          y: () => -window.innerHeight * 0.35 * speed,
          rotate: `+=${speed * 80}`,
          ease: "none",
          scrollTrigger: scrub,
        });
      });
      gsap.to(".js-cup", { y: 120, rotate: 18, ease: "none", scrollTrigger: scrub });
      gsap.to(".js-stripe", { xPercent: -12, ease: "none", scrollTrigger: scrub });
    },
    { scope: root },
  );

  return (
    <header ref={root} className="relative isolate min-h-svh overflow-hidden bg-cream">
      <div className="relative z-[3] flex flex-wrap justify-center gap-3.5 bg-caramel px-[clamp(16px,4vw,56px)] py-2 font-mono text-xs uppercase tracking-[0.12em] text-milk">
        <span>Get 5% off your first jar of Daily Nourish.</span>
        <a href="#shop" className="font-bold">Shop now →</a>
      </div>

      <nav aria-label="Main" className="relative z-[3] grid grid-cols-[1fr_auto_1fr] items-center px-[clamp(16px,4vw,56px)] py-[18px]">
        <a href="#why" className={`${btn.pill} justify-self-start`}>
          <span aria-hidden="true">☰</span> Explore
        </a>
        <a
          href="#top"
          aria-label="Srivats home"
          className="grid justify-items-center rounded-full border-[1.5px] border-espresso bg-milk px-[18px] py-2.5 text-espresso no-underline max-[520px]:px-3 max-[520px]:py-2"
        >
          <span className="-mr-[0.3em] font-display text-[22px] leading-none tracking-[0.3em] max-[520px]:text-[17px]">SRIVATS</span>
          <span className="text-[10px] tracking-[0.08em]">Wellness &amp; Lifestyle</span>
        </a>
        <a href="#shop" aria-label="Go to shop" className={`${btn.icon} justify-self-end`}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8Z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
        </a>
      </nav>

      {/* Diagonal latte stripe with a caramel shadow stripe, echoing a coffee bag band */}
      <div
        aria-hidden="true"
        className="js-stripe absolute -top-[20%] left-[38%] -z-10 h-[160%] w-[90px] rotate-[34deg] bg-latte shadow-[140px_0_0_-20px_color-mix(in_oklab,var(--color-caramel)_35%,transparent)] max-md:left-[60%]"
      />

      {BEANS.map((b, i) => (
        <span
          key={i}
          data-speed={b.speed}
          className="js-bean pointer-events-none absolute z-[1] block drop-shadow-[0_6px_8px_rgb(26_16_10/0.25)]"
          style={{ left: b.x, top: b.y, width: b.s, rotate: `${b.r}deg` }}
        >
          <Bean tone={b.tone} className="block h-auto w-full" />
        </span>
      ))}

      <div
        id="top"
        className="relative z-[2] mx-auto grid max-w-[1440px] grid-cols-[1.05fr_1fr] items-center gap-[clamp(24px,4vw,64px)] px-[clamp(16px,4vw,56px)] pt-[clamp(16px,4vh,48px)] pb-20 max-md:grid-cols-1"
      >
        <div>
          <div className="js-fade mb-[22px] flex gap-2">
            <Tag tone="milk">High protein</Tag>
            <Tag tone="milk">No preservatives</Tag>
          </div>
          <h1 className="grid gap-1.5">
            <span className="js-line block overflow-hidden pb-[0.04em] font-marker text-[clamp(2rem,min(4.4vw,8svh),4.2rem)] leading-[1.05] text-caramel uppercase">
              <span className="block">Dadi knew best…</span>
            </span>
            <span className="js-line block overflow-hidden pb-[0.04em] font-display text-[clamp(3.4rem,min(8.4vw,14svh),8rem)] leading-[0.92] text-espresso uppercase">
              <span className="block">Daily nourish.</span>
            </span>
          </h1>
          <p className="js-fade mt-6 max-w-[46ch] text-ink/80">
            A wholesome blend of roasted nuts, seeds and cereals. Stir it into your morning cup of
            milk, blend it into smoothies, or fold it into sweets. No preservatives, no fuss.
          </p>
          <div className="js-fade mt-7 flex flex-wrap gap-3">
            <a href="#shop" className={`${btn.solid} max-[520px]:flex-[1_1_100%]`}>Shop the blend</a>
            <a href="#rituals" className={`${btn.ghost} max-[520px]:flex-[1_1_100%]`}>How to use it →</a>
          </div>
          <div className="js-fade mt-7 inline-flex items-center gap-3.5 rounded-2xl bg-latte px-[18px] py-3 font-mono text-xs leading-normal">
            <strong className="font-display text-[34px] leading-none font-normal">25g</strong>
            <span>
              per serve · 98.6 kcal
              <br />
              10 serves in every 250g jar
            </span>
          </div>
          <p className={`js-fade mt-[18px] font-mono text-xs uppercase tracking-[0.14em] text-coffee`}>
            ● Made in Agra, India
          </p>
        </div>

        <div className="grid place-items-center">
          <div className="js-cup relative grid aspect-square w-[min(500px,100%,64svh)] place-items-center max-md:mt-6 max-md:w-[min(400px,86%)]">
            <svg viewBox="0 0 120 120" aria-hidden="true" className="absolute -top-[22%] z-[3] w-[30%] opacity-35">
              <path className={steamPath} d="M30 110 C 10 80, 50 70, 30 40 S 40 10, 30 0" />
              <path className={`${steamPath} [animation-delay:-1.2s]`} d="M60 110 C 40 80, 80 70, 60 40 S 70 10, 60 0" />
              <path className={`${steamPath} [animation-delay:-2.4s]`} d="M90 110 C 70 80, 110 70, 90 40 S 100 10, 90 0" />
            </svg>
            {/* saucer */}
            <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,var(--color-milk)_0_58%,#eadfce_59%_64%,var(--color-milk)_65%_100%)] shadow-[0_30px_60px_-20px_rgb(36_22_14/0.45),inset_0_-6px_14px_rgb(36_22_14/0.08)]" />
            {/* cup */}
            <div className="relative aspect-square w-[70%] rounded-full bg-milk p-[4.5%] shadow-[0_18px_30px_-10px_rgb(36_22_14/0.5),inset_0_0_0_2px_#eadfce]">
              <div className="absolute top-1/2 -right-[17%] -z-10 h-[16%] w-[24%] -translate-y-1/2 rounded-r-[40px] bg-milk shadow-[6px_10px_18px_-8px_rgb(36_22_14/0.5)]" />
              <div className="size-full overflow-hidden rounded-full shadow-[inset_0_6px_16px_rgb(0_0_0/0.45)]">
                <ShaderCanvas variant="latte" className="block size-full" label="A swirling cup of milk with Daily Nourish stirred in" />
              </div>
            </div>
            <p className="absolute right-[4%] -bottom-[4%] -rotate-6 text-lg">
              <Marker>Move to stir</Marker>
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
