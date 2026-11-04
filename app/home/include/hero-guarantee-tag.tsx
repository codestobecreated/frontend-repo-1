"use client";

import React, { useEffect, useState } from "react";
import { FiShield } from "react-icons/fi";
import { PARTNER_GUARANTEES as GUARANTEES } from "@/app/ui/guarantees";

// Every claim here must match the Relux Electric franchise agreement.
const N = GUARANTEES.length;
const STEP_MS = 2400;

/**
 * Tag line above the hero heading: "Only Company Offering" with the guarantee name rolling up every few seconds.
 * All names share one grid cell, so the pill keeps the width of the longest name and never jumps.
 */
export default function HeroGuaranteeTag() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setActive((a) => (a + 1) % N), STEP_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <p className="mb-3.5 sm:mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-[#00b14f]/45 bg-black/55 backdrop-blur-sm py-1 pl-1 pr-3 sm:pr-4 text-[10px] sm:text-xs font-semibold text-white shadow-[0_0_20px_rgba(0,177,79,0.25)]">
      <span aria-hidden="true" className="relative flex w-5 h-5 sm:w-6 sm:h-6 shrink-0 items-center justify-center rounded-full bg-[#00b14f] text-white">
        <span className="absolute inset-0 rounded-full bg-[#00b14f] animate-ping opacity-40 motion-reduce:hidden" />
        <FiShield className="relative w-3 h-3 sm:w-3.5 sm:h-3.5" />
      </span>
      <span aria-hidden="true" className="text-[#00e676]">★</span>
      <span className="whitespace-nowrap">Only Company Offering</span>
      {/* Screen readers and search engines get the full list once; the rolling names are visual */}
      <span className="sr-only">: {GUARANTEES.join(", ")}</span>
      <span aria-hidden="true" className="relative inline-grid overflow-hidden">
        {GUARANTEES.map((g, i) => {
          const state = i === active ? "translate-y-0 opacity-100 blur-0" : i === (active - 1 + N) % N ? "-translate-y-full opacity-0 blur-[2px]" : "translate-y-full opacity-0 blur-[2px]";
          return (
            <span
              key={g}
              className={`[grid-area:1/1] whitespace-nowrap font-bold uppercase tracking-wide text-[#00e676] transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${state}`}
            >
              {g}
            </span>
          );
        })}
      </span>
    </p>
  );
}
