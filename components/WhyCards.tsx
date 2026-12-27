"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { linkArrow } from "@/lib/ui";
import AssetImage from "./AssetImage";
import { JarArt, Marker, Pulse, Tag } from "./Art";

type Card = { chip: string; title: string; body: string; media: ReactNode };

const panel =
  "absolute inset-0 grid place-content-center text-center text-cream bg-teal bg-[radial-gradient(circle_at_30%_20%,color-mix(in_oklab,var(--color-lagoon)_80%,transparent),transparent_60%)]";
const photo = "block size-full object-cover outline outline-1 -outline-offset-1 outline-black/10";
const photoContain = `${photo} object-contain bg-butter p-4`;

function Stat({ value, unit, note }: { value: string; unit: string; note: string }) {
  return (
    <div className={panel}>
      <Pulse kind="split" className="absolute top-[10%] left-[10%] w-[70px] -rotate-[24deg] opacity-90" />
      <Pulse kind="almond" className="absolute right-[12%] bottom-[8%] w-[90px] rotate-40 opacity-90" />
      <span className="font-display text-[clamp(5rem,11vw,9rem)] leading-[0.9]">
        {value}
        <small className="ml-1 text-[0.4em]">{unit}</small>
      </span>
      <span className="mt-2.5 font-mono text-[13px] uppercase tracking-[0.14em]">{note}</span>
    </div>
  );
}

const CARDS: Card[] = [
  {
    chip: "High protein",
    title: "14.4g protein in every 100g.",
    body: "Roasted bengal gram leads the blend at 22%, backed by almonds, cashews and pistachios. That's 3.6g of protein in a single 25g serve.",
    media: <Stat value="14.4" unit="g" note="protein / 100g" />,
  },
  {
    chip: "High fibre",
    title: "Fibre that keeps you going.",
    body: "Oats, pumpkin, sunflower and watermelon seeds add 10.8g of dietary fibre per 100g, so breakfast actually lasts the morning.",
    media: <Stat value="10.8" unit="g" note="dietary fibre / 100g" />,
  },
  {
    chip: "Trans fat free",
    title: "Zero trans fat. Really zero.",
    body: "0.00g trans fat per serve. Just the natural fats from roasted nuts and seeds, the way Dadi measured them.",
    media: <Stat value="0.0" unit="g" note="trans fat / serve" />,
  },
  {
    chip: "No preservatives",
    title: "Nothing added to stretch the shelf.",
    body: "A wholesome blend with no preservatives. Keep it in a cool, dry place, close the jar tightly, and it stays as good as the day it was ground.",
    media: (
      <AssetImage
        src="/assets/jar-photo.png"
        alt="The Daily Nourish jar"
        className={photo}
        fallback={
          <div className="absolute inset-0 bg-butter">
            <JarArt className="absolute inset-[6%] size-[88%]" />
          </div>
        }
      />
    ),
  },
  {
    chip: "Dadi's recipe",
    title: "Older than the word superfood.",
    body: "Cardamom, cinnamon, dry ginger and nutmeg, ground with the same patience as the stone mortar on our label. A recipe passed down, not dreamed up.",
    media: (
      <AssetImage
        src="/assets/label.png"
        alt="The Daily Nourish label artwork"
        className={photoContain}
        fallback={<Stat value="4" unit="" note="warming spices" />}
      />
    ),
  },
  {
    chip: "Product of India",
    title: "Made in Agra, India.",
    body: "Blended and packed by Vatsalya Super Foods in Agra, Uttar Pradesh. FSSAI registered, made for families who want something honest in their kitchen.",
    media: (
      <AssetImage
        src="/assets/logo-badge.png"
        alt="Srivats Wellness & Lifestyle, Product of India badge"
        className={photoContain}
        fallback={<Stat value="IN" unit="" note="proudly made in India" />}
      />
    ),
  },
];

const TILTS = [-2, 3, -3.5, 2.5, -1.5, 3.5];
const pad = (n: number) => String(n).padStart(2, "0");

export default function WhyCards() {
  const root = useRef<HTMLElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>(".js-card");
      const total = cards.length;
      if (prefersReducedMotion()) return;

      gsap.set(cards, { rotate: (i) => TILTS[i] });
      gsap.set(cards.slice(1), { xPercent: 120, yPercent: 8, rotate: (i) => TILTS[i + 1] + 10 });

      const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 1 } });
      cards.slice(1).forEach((card, i) => {
        const at = i * 1.2;
        const behind = cards.slice(0, i + 1);
        // Incoming card sweeps in from the right and settles on its tilt…
        tl.to(card, { xPercent: 0, yPercent: 0, rotate: TILTS[i + 1] }, at);
        // …while the stack behind it is pushed back like papers on a table.
        tl.to(behind, { scale: (j) => 1 - (i + 1 - j) * 0.05, yPercent: (j) => -(i + 1 - j) * 5 }, at);
        tl.to(behind.map((c) => c.querySelector(".js-shade")), { opacity: (j) => Math.min(0.5, (i + 1 - j) * 0.16) }, at);
      });

      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: () => `+=${window.innerHeight * (total - 0.5)}`,
        pin: true,
        scrub: 0.8,
        animation: tl,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          // A card counts as "current" once its entrance is half done.
          const t = self.progress * tl.duration();
          const idx = gsap.utils.clamp(1, total, Math.floor((t - 0.5) / 1.2) + 2);
          if (counter.current) counter.current.textContent = pad(idx);
        },
      });
    },
    { scope: root },
  );

  return (
    <section
      id="why"
      ref={root}
      className="relative grid min-h-svh grid-rows-[auto_1fr] overflow-hidden px-[clamp(16px,4vw,56px)] pt-16 pb-10"
    >
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[1fr_auto] items-end gap-x-6 gap-y-3">
        <div className="col-span-full justify-self-start">
          <Tag>Why Daily Nourish</Tag>
        </div>
        <h2 className="display-type text-[clamp(2.4rem,6vw,5.6rem)] text-cream">
          Built for <Marker className="text-turmeric">every morning.</Marker>
        </h2>
        <p aria-hidden="true" className="font-mono text-sm tracking-[0.1em] text-butter tabular-nums">
          <span ref={counter}>01</span> / {pad(CARDS.length)}
        </p>
      </div>

      <ol className="relative mx-auto mt-8 min-h-[min(64vh,520px)] w-[min(1000px,100%)] list-none p-0 max-md:min-h-[min(72vh,620px)] motion-reduce:grid motion-reduce:min-h-0 motion-reduce:gap-6">
        {CARDS.map((c, i) => (
          <li
            key={c.chip}
            style={{ zIndex: i + 1 }}
            className="js-card absolute inset-0 grid origin-bottom grid-cols-[0.9fr_1.1fr] overflow-hidden rounded-[28px] bg-cream text-ink shadow-[0_30px_60px_-24px_rgb(0_0_0/0.6)] will-change-transform max-md:grid-cols-1 max-md:grid-rows-[38%_1fr] motion-reduce:relative motion-reduce:inset-auto"
          >
            <div className="relative overflow-hidden bg-teal">{c.media}</div>
            <div className="flex flex-col gap-[18px] p-[clamp(24px,4vw,48px)] max-md:gap-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.08em] shadow-[inset_0_0_0_1.5px_rgb(11_37_38/0.3)]">
                  <i aria-hidden="true" className="size-2 rounded-full bg-maroon" /> {c.chip}
                </span>
                <span className="font-mono text-[13px] text-ink/55 tabular-nums">
                  {pad(i + 1)} / {pad(CARDS.length)}
                </span>
              </div>
              <h3 className="font-display text-[clamp(1.9rem,3.4vw,3rem)] leading-none uppercase">{c.title}</h3>
              <p className="max-w-[48ch] font-mono text-[14.5px] leading-[1.75] text-ink/80 max-md:text-[13.5px] max-md:leading-relaxed">
                {c.body}
              </p>
              <a href="#shop" className={`${linkArrow} mt-auto`}>
                Shop the blend{" "}
                <span aria-hidden="true" className="inline-block transition-transform duration-200 ease-out-strong group-hover:translate-x-1">→</span>
              </a>
            </div>
            <div aria-hidden="true" className="js-shade pointer-events-none absolute inset-0 bg-ink opacity-0" />
          </li>
        ))}
      </ol>
    </section>
  );
}
