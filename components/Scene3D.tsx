"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { LITE, prefersReducedMotion } from "@/lib/gsap";

/**
 * Loads a 3D scene in the browser, after the page has rendered. The fallback
 * shows until it is ready, and stays on phones and on devices without WebGL.
 * `mount` must be stable: define it outside the component or memoise it.
 */
export default function Scene3D({
  mount,
  label,
  className,
  hostClassName = "inset-0",
  fallback,
}: {
  mount: (host: HTMLElement, still: boolean) => Promise<() => void>;
  label: string;
  className: string;
  hostClassName?: string;
  fallback?: ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const lite = window.matchMedia(LITE);
    let stop = () => {};
    const update = () => {
      stop();
      stop = () => {};
      if (lite.matches) return; // Phones never download the 3D code.
      let gone = false;
      let dispose: (() => void) | undefined;
      mount(host.current!, prefersReducedMotion())
        .then((cleanup) => {
          if (gone) return cleanup();
          dispose = cleanup;
          setReady(true);
        })
        .catch((error) => console.warn("3D scene not available", error));
      stop = () => {
        gone = true;
        dispose?.();
        setReady(false);
      };
    };
    update();
    lite.addEventListener("change", update);
    return () => {
      lite.removeEventListener("change", update);
      stop();
    };
  }, [mount]);

  return (
    <div role="img" aria-label={label} className={className}>
      <div ref={host} className={`absolute ${hostClassName} transition-opacity duration-500 ${ready ? "" : "opacity-0"}`} />
      {!ready && fallback}
    </div>
  );
}
