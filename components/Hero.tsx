"use client";

import { useCallback, useRef, type ReactNode } from "react";
import { gsap, LITE, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { btn } from "@/lib/ui";
import AccountLink from "./shop/AccountLink";
import CartButton from "./shop/CartButton";
import Logo from "./Logo";
import Scene3D from "./Scene3D";
import { JarArt, JarStill, Marker, Pulse, Tag } from "./Art";

const PULSES = [
  { x: "8%", y: "14%", s: 54, r: -30, speed: 1.4, kind: "split" },
  { x: "17%", y: "6%", s: 38, r: 40, speed: 0.8, kind: "whole" },
  { x: "3%", y: "40%", s: 30, r: 10, speed: 1.8, kind: "pumpkin" },
  { x: "44%", y: "8%", s: 34, r: 70, speed: 1.1, kind: "split" },
  { x: "52%", y: "78%", s: 46, r: -60, speed: 1.6, kind: "almond" },
  { x: "92%", y: "12%", s: 40, r: 20, speed: 1.2, kind: "whole" },
  { x: "88%", y: "78%", s: 50, r: -15, speed: 2, kind: "split" },
  { x: "70%", y: "92%", s: 28, r: 50, speed: 0.9, kind: "pumpkin" },
] as const;

/** prices and barPrices: loaded on the server. */
export default function Hero({ prices, barPrices }: { prices: ReactNode; barPrices: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const scene = useRef({ intro: 0, scroll: 0 });

  const mount = useCallback(async (host: HTMLElement, still: boolean) => {
    const { mountHeroScene } = await import("@/lib/three/hero-scene");
    const state = scene.current;
    if (still) state.intro = 1;
    const dispose = await mountHeroScene(host, state, still);
    // Plays once the jar is loaded, so nobody misses it.
    const intro = still ? null : gsap.fromTo(state, { intro: 0 }, { intro: 1, duration: 1.8, ease: "expo.out" });
    return () => {
      intro?.kill();
      dispose();
    };
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const intro = gsap.timeline({ defaults: { ease: "expo.out", duration: 1.2 } });
      intro
        .from(".js-line > span", { yPercent: 110, stagger: 0.12 })
        .from(".js-fade", { y: 20, opacity: 0, stagger: 0.08, duration: 0.9 }, 0.35)
        .from(".js-pulse", { y: -60, opacity: 0, rotate: "+=90", stagger: 0.05, duration: 1.4 }, 0.2);

      if (window.matchMedia(LITE).matches) return; // Phones keep the entrance, without the parallax.

      const scrub = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      // Parallax: each grain drifts at its own speed while the 3D jar turns and its grains rain down.
      gsap.utils.toArray<HTMLElement>(".js-pulse").forEach((el) => {
        const speed = Number(el.dataset.speed);
        gsap.to(el, {
          y: () => -window.innerHeight * 0.35 * speed,
          rotate: `+=${speed * 80}`,
          ease: "none",
          scrollTrigger: scrub,
        });
      });
      gsap.to(scene.current, { scroll: 1, ease: "none", scrollTrigger: { ...scrub, scrub: 0.6 } });
      gsap.to(".js-stripe", { xPercent: -12, ease: "none", scrollTrigger: scrub });
    },
    { scope: root },
  );

  return (
    <header ref={root} className="relative isolate min-h-svh overflow-hidden bg-cream">
      <div className="relative z-[3] flex flex-wrap justify-center gap-3.5 bg-maroon px-[clamp(16px,4vw,56px)] py-2 font-mono text-xs uppercase tracking-[0.12em] text-milk">
        <span>Get 5% off your first order with code <strong>DADI5</strong></span>
        <span className="font-bold normal-case tabular-nums">{barPrices}</span>
        <a href="#shop" className="-my-2 py-2 font-bold">Shop now →</a>
      </div>

      <nav aria-label="Main" className="relative z-[3] mx-auto grid w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-x-3 max-[360px]:gap-x-2 px-[clamp(16px,4vw,56px)] py-[18px] max-[520px]:grid-cols-[auto_1fr_auto]">
        <a href="#why" className={`${btn.pill} justify-self-start`}>
          <span aria-hidden="true">☰</span> <span className="max-[520px]:sr-only">Explore</span>
        </a>
        <a
          href="#top"
          aria-label="Srivats home"
          className="grid justify-items-center justify-self-center rounded-full border-[1.5px] border-pine bg-milk px-6 py-1.5 no-underline max-[520px]:px-4 max-[360px]:px-2.5"
        >
          <Logo />
        </a>
        <div className="flex gap-2.5 justify-self-end">
          <AccountLink />
          <CartButton />
        </div>
      </nav>

      {/* Diagonal butter stripe with a teal shadow stripe, echoing the bands on the label */}
      <div
        aria-hidden="true"
        className="js-stripe absolute -top-[20%] left-[38%] -z-10 h-[160%] w-[90px] rotate-[34deg] bg-butter shadow-[140px_0_0_-20px_color-mix(in_oklab,var(--color-lagoon)_30%,transparent)] max-md:left-[60%]"
      />

      {PULSES.map((b, i) => (
        <span
          key={i}
          data-speed={b.speed}
          className="js-pulse will-change-transform pointer-events-none absolute z-[1] block drop-shadow-[0_6px_8px_rgb(11_37_38/0.25)]"
          style={{ left: b.x, top: b.y, width: b.s, rotate: `${b.r}deg` }}
        >
          <Pulse kind={b.kind} className="block h-auto w-full" />
        </span>
      ))}

      <div
        id="top"
        className="relative z-[2] mx-auto grid max-w-[1440px] grid-cols-[1.05fr_1fr] items-center gap-[clamp(24px,4vw,64px)] px-[clamp(16px,4vw,56px)] pt-[clamp(16px,4vh,48px)] pb-20 max-md:grid-cols-1"
      >
        <div>
          <div className="js-fade mb-[22px] flex flex-wrap gap-2">
            <Tag tone="milk">No added colours</Tag>
            <Tag tone="milk">No preservatives</Tag>
          </div>
          <h1 className="grid gap-1.5">
            <span className="js-line block overflow-hidden pb-[0.04em] font-marker text-[clamp(2rem,min(4.4vw,8svh),4.2rem)] leading-[1.05] text-maroon uppercase">
              <span className="block">Dadi knew best…</span>
            </span>
            <span className="js-line block overflow-hidden pb-[0.04em] font-display text-[clamp(3.4rem,min(8.4vw,14svh),8rem)] leading-[0.92] text-pine uppercase">
              <span className="block">Daily nourish.</span>
            </span>
          </h1>
          <p className="js-fade mt-6 max-w-[46ch] text-ink/80">
            A wholesome blend of roasted nuts, seeds and cereals. Stir it into your morning glass of
            milk, blend it into smoothies, or fold it into sweets. No preservatives, no fuss.
          </p>
          <div className="js-fade mt-6 min-h-9 text-pine">{prices}</div>
          <div className="js-fade mt-7 flex flex-wrap gap-3">
            <a href="#shop" className={`${btn.solid} max-[520px]:flex-[1_1_100%]`}>Shop the blend</a>
            <a href="#rituals" className={`${btn.ghost} max-[520px]:flex-[1_1_100%]`}>How to use it →</a>
          </div>
          <div className="js-fade mt-7 inline-flex items-center gap-3.5 rounded-2xl bg-butter px-[18px] py-3 font-mono text-xs leading-normal">
            <strong className="font-display text-[34px] leading-none font-normal">25g</strong>
            <span>
              per serve · 114.2 kcal
              <br />
              10 serves in 250g · 20 in 500g
            </span>
          </div>
          <p className={`js-fade mt-[18px] font-mono text-xs uppercase tracking-[0.14em] text-teal`}>
            ● Made in Agra, India
          </p>
        </div>

        <div className="relative max-md:-mx-4">
          <Scene3D
            mount={mount}
            label="The Daily Nourish jar with roasted gram, almonds and seeds around it"
            className="pointer-events-none relative h-[min(680px,78svh)] w-full max-md:h-[min(420px,60svh)]"
            // Larger than its column and faded at the rim, so no grain is cut off.
            hostClassName="-inset-x-[16%] -inset-y-[15%] [mask-image:radial-gradient(closest-side,#000_72%,transparent)]"
            fallback={
              <>
                <JarArt className="absolute inset-[14%] m-auto h-[72%] lite:hidden" />
                <JarStill lazy={false} className="hidden h-full lite:block" />
              </>
            }
          />
          <p aria-hidden="true" className="pointer-events-none absolute right-[4%] bottom-[2%] -rotate-6 text-lg max-md:hidden">
            <Marker>Scroll to spin</Marker>
          </p>
        </div>
      </div>
    </header>
  );
}
