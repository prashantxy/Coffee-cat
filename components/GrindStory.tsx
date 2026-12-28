"use client";

import { useCallback, useRef } from "react";
import { gsap, CALM, MOVING, useGSAP } from "@/lib/gsap";
import type { GrindState } from "@/lib/three/grind-scene";
import { JarStill, Marker, Tag } from "./Art";
import Scene3D from "./Scene3D";

const STEPS = [
  { title: "Whole", body: "Roasted bengal gram comes first, then almonds, pistachios and seeds. Nothing you need to look up." },
  { title: "Ground", body: "Pounded down to a fine, golden powder, the way Dadi did it with a mortar and pestle." },
  { title: "Into the jar", body: "Straight in, lid on. No preservatives." },
];

/** When each step takes over, on the timeline below: pestle arrives, then mortar lifts. */
const STEP_STARTS = [0, 3, 6.2];

export default function GrindStory() {
  const root = useRef<HTMLElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const state = useRef<GrindState>({ fall: 0, pestle: 0, grind: 0, jar: 0, tip: 0, pour: 0, exit: 0, finish: 0 });

  const mount = useCallback(async (host: HTMLElement, still: boolean) => {
    const { mountGrindScene, GRIND_END } = await import("@/lib/three/grind-scene");
    if (still) Object.assign(state.current, GRIND_END);
    return mountGrindScene(host, anchor.current!, state.current, still);
  }, []);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      const s = state.current;
      media.add(CALM, () => {
        Object.assign(s, { fall: 1, pestle: 0, grind: 1, jar: 1, tip: 1, pour: 1, exit: 1, finish: 1 });
      });
      media.add(MOVING, () => {
        Object.assign(s, { fall: 0, pestle: 0, grind: 0, jar: 0, tip: 0, pour: 0, exit: 0, finish: 0 });
        const steps = gsap.utils.toArray<HTMLElement>(".js-step");
        gsap.set(steps.slice(1), { autoAlpha: 0, y: 12 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${window.innerHeight * 4}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to(s, { fall: 1, duration: 3 }, 0)
          .to(s, { pestle: 1, duration: 0.7, ease: "power2.out" }, 2.8)
          .to(s, { grind: 1, duration: 2.6 }, 3.4)
          .to(s, { pestle: 0, duration: 0.6, ease: "power2.in" }, 6)
          .to(s, { jar: 1, duration: 0.6, ease: "back.out(1.4)" }, 6.8)
          .to(s, { tip: 1, duration: 0.9, ease: "power2.inOut" }, 6.4)
          .to(s, { pour: 1, duration: 1.7 }, 7.4)
          .to(s, { exit: 1, duration: 0.9, ease: "power2.inOut" }, 9.1)
          .to(s, { finish: 1, duration: 1.3, ease: "power1.inOut" }, 9.4)
          .to({}, { duration: 0.6 });
        tl.fromTo(".js-progress", { scaleX: 0 }, { scaleX: 1, duration: tl.duration() }, 0);

        // The text runs on its own clock, not the scroll, so stopping between two steps never leaves it half faded.
        let current = 0;
        tl.eventCallback("onUpdate", () => {
          const next = STEP_STARTS.findLastIndex((start) => tl.time() >= start);
          if (next === current) return;
          current = next;
          steps.forEach((step, index) => {
            const active = index === next;
            gsap.to(step, {
              autoAlpha: active ? 1 : 0,
              y: active ? 0 : index < next ? -12 : 12,
              duration: active ? 0.35 : 0.15,
              delay: active ? 0.12 : 0,
              ease: "power2.out",
              overwrite: true,
            });
          });
        });
        return () => {
          gsap.killTweensOf(steps);
          gsap.set(steps, { clearProps: "all" });
        };
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="grind-title"
      className="relative h-svh min-h-[500px] overflow-hidden bg-teal text-cream lite:bg-[linear-gradient(transparent_calc(100%-84px),var(--color-lagoon)_0)] calm:h-auto calm:md:min-h-[640px]"
    >
      <Scene3D
        mount={mount}
        label="Roasted gram, nuts and seeds fall into a stone mortar, are ground to powder and fill the Daily Nourish jar"
        className="absolute inset-0 lite:hidden"
        // The scene sets --floor, so the line always meets the middle of the platform.
        hostClassName="inset-0 bg-[linear-gradient(180deg,transparent_var(--floor,80%),var(--color-lagoon)_var(--floor,80%))] max-md:[mask-image:linear-gradient(transparent_calc(var(--top,0px)-24px),#000_calc(var(--top,0px)+24px))]"
      />
      <div className="pointer-events-none relative mx-auto grid h-full max-w-[1440px] grid-cols-[1fr_1.15fr] items-center gap-[clamp(24px,4vw,64px)] px-[clamp(16px,4vw,56px)] py-10 calm:min-h-[inherit] max-md:grid-cols-1 max-md:grid-rows-[auto_minmax(0,1fr)] max-md:gap-4 max-md:py-6 calm:max-md:grid-rows-[auto_320px]">
        <div className="md:pb-[9svh]">
          <Tag tone="milk">How it is made</Tag>
          <h2 id="grind-title" className="display-type mt-5 text-cream">
            {/* The display font starts slightly inside its box, so nudge it onto the text edge. */}
            <span className="-ml-[0.035em] block">From gram</span>
            <Marker className="block text-turmeric">to jar.</Marker>
          </h2>
          <ol className="mt-8 grid max-w-[420px] list-none p-0 calm:gap-6 max-md:mt-4">
            {STEPS.map((step, i) => (
              <li key={step.title} className="js-step col-start-1 row-start-1 calm:col-auto calm:row-auto">
                <p className="font-mono text-xs uppercase tracking-[0.14em]">Step {i + 1} of {STEPS.length}</p>
                <h3 className="mt-2 font-display text-4xl leading-none text-turmeric uppercase max-md:text-2xl">{step.title}</h3>
                <p className="mt-3 max-md:mt-2">{step.body}</p>
              </li>
            ))}
          </ol>
          <div aria-hidden="true" className="mt-8 h-1 max-w-[420px] overflow-hidden rounded-full bg-cream/25 calm:hidden max-md:mt-4">
            <div className="js-progress h-full origin-left bg-turmeric" />
          </div>
        </div>
        <div ref={anchor} className="h-full min-h-0">
          <JarStill className="hidden h-full lite:block" />
        </div>
      </div>
    </section>
  );
}
