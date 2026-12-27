"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "@/lib/gsap";

/**
 * Pinned sections add their height after the browser has jumped to a #link, so
 * this jumps again on each layout refresh until the visitor scrolls.
 * Render inside <Suspense>: the path is only known at request time.
 */
export default function HashJump() {
  const pathname = usePathname();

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

  return null;
}
