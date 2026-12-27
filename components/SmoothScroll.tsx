"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/** Lenis drives the scroll; GSAP's ticker drives Lenis so ScrollTrigger stays in lockstep. */
export default function SmoothScroll() {
  const pathname = usePathname();

  // Pinned sections add their height after the browser has jumped to a #link,
  // so jump again on each layout refresh until the visitor scrolls.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const jump = () => {
      const target = document.getElementById(id);
      if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 40, behavior: "instant" });
    };
    const inputs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    const stop = () => {
      ScrollTrigger.removeEventListener("refresh", jump);
      inputs.forEach((name) => window.removeEventListener(name, stop));
    };
    ScrollTrigger.addEventListener("refresh", jump);
    inputs.forEach((name) => window.addEventListener(name, stop, { passive: true }));
    const timer = setTimeout(() => ScrollTrigger.refresh(), 100);
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [pathname]);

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
