"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { Marker, Tag } from "./Art";

const ROWS: [string, number, number, string, string?][] = [
  ["Energy", 456.9, 114.22, "5.71", "kcal"],
  ["Protein", 18.94, 4.73, "8.77"],
  ["Carbohydrates", 48.8, 12.2, "–"],
  ["Total sugar", 12.37, 3.09, "–"],
  ["Added sugar", 10.21, 2.55, "5.11"],
  ["Dietary fibre", 10.8, 2.7, "9.00"],
  ["Total fat", 22.91, 5.72, "8.55"],
  ["Saturated fat", 3.1, 0.77, "3.52"],
  ["Trans fat", 0, 0, "0.00"],
  ["Sodium", 11.1, 2.78, "0.14", "mg"],
  ["Calcium", 116, 29, "2.90", "mg"],
  ["Vitamin E", 4.62, 1.15, "11.50", "mg"],
];

const cell = "border-b border-dotted border-pine/35 px-1 py-2";
const number = `${cell} text-right`;
const dashed = "flex justify-between border-pine";

export default function Nutrition() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const trigger = { trigger: ".js-receipt", start: "top 80%", once: true };
      gsap.from(".js-receipt", { yPercent: 30, rotate: -6, opacity: 0, duration: 1.3, ease: "expo.out", scrollTrigger: trigger });
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const end = Number(el.dataset.count);
        const obj = { v: 0 };
        el.textContent = "0.00";
        gsap.to(obj, {
          v: end,
          duration: 1.6,
          ease: "power3.out",
          scrollTrigger: trigger,
          onUpdate: () => {
            el.textContent = obj.v.toFixed(2);
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="nutri-title"
      className="mx-auto grid max-w-[1440px] grid-cols-2 items-center gap-x-16 gap-y-12 px-[clamp(16px,4vw,56px)] py-[clamp(90px,14vh,150px)] max-md:grid-cols-1"
    >
      <div className="grid justify-items-start gap-5">
        <Tag>Nutritional information</Tag>
        <h2 id="nutri-title" className="display-type text-pine">
          The <Marker>honest</Marker> numbers.
        </h2>
        <p className="max-w-[44ch]">
          Approximate values. One serve is 25g: 10 serves in the 250g jar, 20 in the 500g jar. %RDA is per serve
          for an average adult, based on a 2,000 kcal/day diet as per FSSAI. Your daily values may be higher or lower
          depending on your energy needs.
        </p>
      </div>

      <div className="js-receipt receipt-tear rotate-[1.5deg] bg-milk px-7 pt-7 pb-8 font-mono text-sm shadow-[0_24px_50px_-24px_rgb(11_37_38/0.5)] max-[520px]:px-4 max-[520px]:text-xs">
        <div className={`${dashed} border-b-2 border-dashed pb-3 font-bold tracking-[0.1em]`}>
          <span>DAILY NOURISH</span>
          <span>250g / 500g</span>
        </div>
        <table className="w-full border-collapse tabular-nums">
          <thead>
            <tr className="text-[11px] uppercase tracking-[0.08em] text-teal">
              <th scope="col" className={`${cell} text-left`}>Nutrient</th>
              <th scope="col" className={number}>per 100g</th>
              <th scope="col" className={number}>per serve</th>
              <th scope="col" className={number}>%RDA</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([name, per100, serve, rda, unit = "g"]) => (
              <tr key={name}>
                <th scope="row" className={`${cell} text-left font-normal`}>{name}</th>
                <td className={number}>
                  <span data-count={per100}>{per100.toFixed(2)}</span> {unit}
                </td>
                <td className={number}>
                  <span data-count={serve}>{serve.toFixed(2)}</span> {unit}
                </td>
                <td className={number}>{rda}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={`${dashed} mt-2.5 border-t-2 border-dashed pt-3.5 pb-1.5 text-xs`}>
          <span>Store cool &amp; dry. Close tightly.</span>
          <span>THANK YOU, DADI ♥</span>
        </div>
      </div>
    </section>
  );
}
