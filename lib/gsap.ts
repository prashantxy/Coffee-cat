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

/** Matches the `calm` variant in globals.css. Use with gsap.matchMedia, which undoes the motion when the screen turns. */
export const CALM = "(prefers-reduced-motion: reduce), (max-height: 499px), (width < 48rem)";
export const MOVING = "(prefers-reduced-motion: no-preference) and (min-height: 500px) and (width >= 48rem)";
/** The opposite of the `flat` variant. */
export const PINNED = "(prefers-reduced-motion: no-preference) and (min-height: 500px)";
/** Matches Tailwind's `max-md`. */
export const PHONE = "(width < 48rem)";
/** Phones, either way up: still artwork instead of 3D and shaders. Matches the `lite` variant. */
export const LITE = "(width < 48rem), ((max-height: 499px) and (pointer: coarse))";

export { gsap, ScrollTrigger, useGSAP };
