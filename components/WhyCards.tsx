"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { gsap, PHONE, PINNED, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { linkArrow } from "@/lib/ui";
import { JarPair, Marker, Pulse, Tag } from "./Art";

type Card = { chip: string; title: string; body: string; media: ReactNode };

const panel =
  "absolute inset-0 grid place-content-center text-center text-cream bg-teal bg-[radial-gradient(circle_at_30%_20%,color-mix(in_oklab,var(--color-lagoon)_80%,transparent),transparent_60%)]";
const photo = "absolute inset-0 block size-full object-cover outline outline-1 -outline-offset-1 outline-black/10";

function Stat({ value, unit, note }: { value: string; unit: string; note: string }) {
  return (
    <div className={panel}>
      <Pulse kind="split" className="absolute top-[10%] left-[10%] w-[70px] max-md:left-[6%] max-md:w-[44px] -rotate-[24deg] opacity-90" />
      <Pulse kind="almond" className="absolute right-[12%] bottom-[8%] w-[90px] max-md:right-[6%] max-md:bottom-[5%] max-md:w-[50px] rotate-40 opacity-90" />
      <span className="relative font-display text-[clamp(3.5rem,min(11vw,11svh),9rem)] leading-[0.9]">
        {value}
        <small className="ml-1 text-[0.4em]">{unit}</small>
      </span>
      <span className="relative mt-2.5 font-mono text-[13px] uppercase tracking-[0.14em]">{note}</span>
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
      <div className="absolute inset-0 bg-butter">
        <JarPair className="absolute inset-x-0 inset-y-[8%] drop-shadow-[0_16px_18px_rgb(11_37_38/0.3)]" />
      </div>
    ),
  },
  {
    chip: "Dadi's recipe",
    title: "Older than the word superfood.",
    body: "Cardamom, cinnamon, dry ginger and nutmeg, ground with the same patience as the stone mortar on our label. A recipe passed down, not dreamed up.",
    media: (
      // eslint-disable-next-line @next/next/no-img-element
      <img loading="lazy" src="/assets/label-dadi.webp" alt="Our label: women grinding the blend with a stone roller and a mortar" width={758} height={503} className={`${photo} object-right`} />
    ),
  },
  {
    chip: "Product of India",
    title: "Made in Agra, India.",
    body: "Blended and packed by Vatsalya Super Foods in Agra, Uttar Pradesh. FSSAI registered, made for families who want something honest in their kitchen.",
    media: (
      // eslint-disable-next-line @next/next/no-img-element
      <img loading="lazy" src="/assets/logo.svg" alt="Srivats Wellness & Lifestyle" width={1984} height={2132} className="absolute inset-0 size-full bg-milk object-contain p-[10%]" />
    ),
  },
];

const TILTS = [-2, 3, -3.5, 2.5, -1.5, 3.5];
const pad = (n: number) => String(n).padStart(2, "0");

export default function WhyCards() {
  const root = useRef<HTMLElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => gsap.matchMedia().add({ pinned: PINNED, phone: PHONE }, (context) => {
      const { pinned, phone } = context.conditions as { pinned: boolean; phone: boolean };
      if (!pinned) return;
      // Load the photos before the section arrives, so none is decoded in the middle of a swipe.
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 250%",
        once: true,
        onEnter: () => root.current?.querySelectorAll("img").forEach((img) => {
          img.loading = "eager";
          img.decode().catch(() => {});
        }),
      });

      const cards = gsap.utils.toArray<HTMLElement>(".js-card");
      if (phone) {
        // The browser stacks the cards (sticky). This only dims and shrinks each one as the next slides over it.
        cards.slice(0, -1).forEach((card, i) => {
          gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: cards[i + 1], start: "top 55%", end: "top 15%", scrub: true },
          })
            .to(card, { scale: 0.95, transformOrigin: "50% 0%" }, 0)
            .to(card.querySelector(".js-shade"), { opacity: 0.3 }, 0);
        });
        return;
      }

      const total = cards.length;
      gsap.set(cards, { rotate: (i) => TILTS[i] });
      gsap.set(cards.slice(1), { xPercent: 120, yPercent: 8, rotate: (i) => TILTS[i + 1] + 10 });

      // Under a finger the cards must keep up, so they follow closely and evenly. A mouse wheel moves in jumps, which need smoothing.
      const touch = window.matchMedia("(pointer: coarse)").matches;
      const tl = gsap.timeline({ defaults: { ease: touch ? "sine.out" : "power3.out", duration: 1 } });
      cards.slice(1).forEach((card, i) => {
        const at = i * 1.2;
        const behind = cards.slice(0, i + 1);
        // Incoming card sweeps in from the right and settles on its tilt…
        tl.to(card, { xPercent: 0, yPercent: 0, rotate: TILTS[i + 1] }, at);
        // …while the stack behind it is pushed back like papers on a table.
        tl.to(behind, {
          scale: (j) => 1 - (i + 1 - j) * 0.05,
          yPercent: (j) => -(i + 1 - j) * 5,
        }, at);
        tl.to(behind.map((c) => c.querySelector(".js-shade")), { opacity: (j) => Math.min(0.5, (i + 1 - j) * 0.16) }, at);
      });

      tl.to({}, { duration: 0.6 }); // Let the last card rest before the page moves on.

      let shown = 1;
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        scrub: touch ? 0.15 : 0.8,
        animation: tl,
        onUpdate: (self) => {
          // A card counts as "current" once its entrance is half done.
          const t = self.progress * tl.duration();
          const idx = gsap.utils.clamp(1, total, Math.floor((t - 0.5) / 1.2) + 2);
          if (idx === shown || !counter.current) return;
          shown = idx;
          counter.current.textContent = pad(idx);
        },
      });
    }),
    { scope: root },
  );

  return (
    // The tall section is the scroll distance, and the browser holds the inner part still (sticky).
    // On phones nothing is held: the page scrolls normally and each card sticks near the top, over the one before.
    <section id="why" ref={root} className="relative h-[650svh] max-md:h-auto flat:h-auto">
      <div className="sticky top-0 grid min-h-svh grid-rows-[auto_1fr] overflow-hidden px-[clamp(16px,4vw,56px)] pt-16 pb-10 max-md:static max-md:min-h-0 max-md:overflow-visible max-md:pb-14 flat:static flat:h-auto flat:min-h-0">
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[1fr_auto] items-end gap-x-6 gap-y-3">
          <div className="col-span-full justify-self-start">
            <Tag>Why Daily Nourish</Tag>
          </div>
          <h2 className="display-type text-[clamp(2rem,6vw,5.6rem)] text-cream">
            Built for <Marker className="text-turmeric">every morning.</Marker>
          </h2>
          <p aria-hidden="true" className="font-mono text-sm whitespace-nowrap tracking-[0.1em] text-butter tabular-nums max-md:hidden flat:hidden">
            <span ref={counter}>01</span> / {pad(CARDS.length)}
          </p>
        </div>

        <ol className="relative mx-auto mt-8 min-h-[min(64vh,520px)] w-[min(1000px,100%)] list-none p-0 max-md:min-h-0 phone-stack:flex phone-stack:flex-col phone-stack:gap-5 md:max-lg:[@media(min-height:500px)]:max-h-[620px] flat:grid flat:min-h-0 flat:gap-6">
          {CARDS.map((c, i) => (
            <li
              key={c.chip}
              style={{ zIndex: i + 1, "--i": i, "--after": CARDS.length - 1 - i } as CSSProperties}
              className="js-card absolute inset-0 phone-stack:sticky phone-stack:inset-auto phone-stack:top-[calc(16px+var(--i)*12px)] phone-stack:mb-[calc(var(--after)*12px)] phone-stack:min-h-[min(540px,calc(100svh-110px))] phone-stack:grid-rows-[minmax(120px,1fr)_auto] grid origin-bottom grid-cols-[0.9fr_1.1fr] rounded-[28px] bg-cream text-ink shadow-[0_30px_60px_-24px_rgb(0_0_0/0.6)] pointer-coarse:shadow-[0_8px_20px_-8px_rgb(0_0_0/0.5)] will-change-transform max-md:grid-cols-1 flat:relative flat:inset-auto flat:max-md:grid-rows-[220px_auto]"
            >
              <div className="relative overflow-hidden rounded-l-[28px] bg-teal max-md:rounded-t-[28px] max-md:rounded-b-none">{c.media}</div>
              <div className="flex flex-col gap-[18px] p-[clamp(20px,4vw,48px)] max-md:gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.08em] shadow-[inset_0_0_0_1.5px_rgb(11_37_38/0.3)]">
                    <i aria-hidden="true" className="size-2 rounded-full bg-maroon" /> {c.chip}
                  </span>
                  <span className="font-mono text-[13px] text-ink/55 tabular-nums">
                    {pad(i + 1)} / {pad(CARDS.length)}
                  </span>
                </div>
                <h3 className="font-display text-[clamp(1.6rem,3.4vw,3rem)] leading-none uppercase">{c.title}</h3>
                <p className="max-w-[48ch] font-mono text-[14.5px] leading-[1.75] text-ink/80 max-md:text-[13.5px] max-md:leading-relaxed">
                  {c.body}
                </p>
                <a href="#shop" className={`${linkArrow} mt-auto`}>
                  Shop the blend{" "}
                  <span aria-hidden="true" className="inline-block transition-transform duration-200 ease-out-strong group-hover:translate-x-1">→</span>
                </a>
              </div>
              <div aria-hidden="true" className="js-shade pointer-events-none absolute inset-0 rounded-[inherit] bg-ink opacity-0 will-change-[opacity]" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
