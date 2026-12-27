"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/** Lenis drives the scroll; GSAP's ticker drives Lenis so ScrollTrigger stays in lockstep. */
export default function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    // Lenis steps aside while the cart is open, so the page behind it stays still.
    const lenis = new Lenis({ lerp: 0.09, anchors: { offset: -40 }, prevent: () => document.querySelector("dialog[open]") !== null });
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
