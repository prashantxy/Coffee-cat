"use client";

import { useCallback, useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import type { GrindState } from "@/lib/three/grind-scene";
import { Marker, Tag } from "./Art";
import Scene3D from "./Scene3D";

const STEPS = [
  { title: "Whole", body: "Roasted bengal gram comes first, then almonds, pistachios and seeds. Nothing you need to look up." },
  { title: "Ground", body: "Pounded down to a fine, golden powder, the way Dadi did it with a mortar and pestle." },
  { title: "Into the jar", body: "Straight in, lid on. No preservatives." },
];

export default function GrindStory() {
  const root = useRef<HTMLElement>(null);
  const state = useRef<GrindState>({ fall: 0, pestle: 0, grind: 0, jar: 0, tip: 0, pour: 0, exit: 0, finish: 0 });

  const mount = useCallback(async (host: HTMLElement, still: boolean) => {
    const { mountGrindScene, GRIND_END } = await import("@/lib/three/grind-scene");
    if (still) Object.assign(state.current, GRIND_END);
    return mountGrindScene(host, state.current, still);
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const s = state.current;
      const steps = gsap.utils.toArray<HTMLElement>(".js-step");
      gsap.set(steps.slice(1), { autoAlpha: 0, y: 40 });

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
      const swap = (from: number, at: number) => {
        tl.to(steps[from], { autoAlpha: 0, y: -40, duration: 0.4 }, at);
        tl.to(steps[from + 1], { autoAlpha: 1, y: 0, duration: 0.4 }, at + 0.35);
      };
      tl.to(s, { fall: 1, duration: 3 }, 0)
        .to(s, { pestle: 1, duration: 0.7, ease: "power2.out" }, 2.8)
        .to(s, { grind: 1, duration: 2.6 }, 3.4)
        .to(s, { pestle: 0, duration: 0.6, ease: "power2.in" }, 6)
        .to(s, { jar: 1, duration: 0.9, ease: "power2.out" }, 6.2)
        .to(s, { tip: 1, duration: 1, ease: "power2.inOut" }, 6.4)
        .to(s, { pour: 1, duration: 1.8 }, 7.3)
        .to(s, { exit: 1, duration: 0.9, ease: "power2.inOut" }, 9.1)
        .to(s, { finish: 1, duration: 1.3, ease: "power1.inOut" }, 9.4)
        .to({}, { duration: 0.6 });
      swap(0, 3);
      swap(1, 6.1);
      tl.fromTo(".js-progress", { scaleX: 0 }, { scaleX: 1, duration: tl.duration() }, 0);
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="grind-title"
      className="relative h-svh min-h-[560px] overflow-hidden bg-teal bg-[linear-gradient(180deg,var(--color-teal)_0_80%,var(--color-lagoon)_80%_100%)] text-cream motion-reduce:h-auto"
    >
      <Scene3D
        mount={mount}
        label="Roasted gram, nuts and seeds fall into a stone mortar, are ground to powder and fill the Daily Nourish jar"
        className="absolute inset-0"
        hostClassName="inset-0 max-md:[mask-image:linear-gradient(transparent_26%,#000_42%)]"
      />
      <div className="pointer-events-none relative mx-auto grid h-full max-w-[1440px] content-center px-[clamp(16px,4vw,56px)] py-14 max-md:content-start max-md:pt-10">
        <div className="max-w-[500px] max-md:max-w-none">
          <Tag tone="milk">How it is made</Tag>
          <h2 id="grind-title" className="display-type mt-4 text-cream">
            From gram <Marker className="text-turmeric">to jar.</Marker>
          </h2>
          <ol className="mt-7 grid list-none p-0 motion-reduce:gap-5 max-md:mt-4">
            {STEPS.map((step, i) => (
              <li key={step.title} className="js-step col-start-1 row-start-1 motion-reduce:col-auto motion-reduce:row-auto">
                <h3 className="font-display text-3xl uppercase text-turmeric max-md:text-2xl">
                  <span className="mr-3 font-mono text-sm text-cream">{i + 1}</span>
                  {step.title}
                </h3>
                <p className="mt-2 max-w-[38ch]">{step.body}</p>
              </li>
            ))}
          </ol>
          <div aria-hidden="true" className="mt-8 h-1 w-40 overflow-hidden rounded-full bg-cream/25 motion-reduce:hidden max-md:mt-4">
            <div className="js-progress h-full origin-left bg-turmeric" />
          </div>
        </div>
      </div>
    </section>
  );
}
