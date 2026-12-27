"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const EASE_OUT = "expo.out";

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Matches the `flat` variant in globals.css. Use with gsap.matchMedia, which undoes the motion when the screen turns. */
export const FLAT = "(prefers-reduced-motion: reduce), (max-height: 499px)";
export const PINNED = "(prefers-reduced-motion: no-preference) and (min-height: 500px)";
/** Matches Tailwind's `max-md`. */
export const PHONE = "(width < 48rem)";

export { gsap, ScrollTrigger, useGSAP };
