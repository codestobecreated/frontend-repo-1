"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FiX } from "react-icons/fi";
import { SHOW_THANK_YOU } from "@/app/ui/analytics";

const CLOSE_MS = 2000;

/**
 * "Thank you" popup after any lead form succeeds (see showThankYou). Closes by itself after 2 seconds and then
 * returns the URL from ...-lead-submitted to the page the visitor was on.
 */
export default function ThankYouPopup() {
  // Bumped on every show, so the timer and the animations restart if two forms are sent in a row
  const [shown, setShown] = useState(0);
  const [open, setOpen] = useState(false);
  const leadHref = useRef("");

  const close = useCallback(() => {
    setOpen(false);
    // Step back off the lead URL, unless the visitor has already moved on (back button, another link)
    if (leadHref.current && window.location.href === leadHref.current) window.history.back();
    leadHref.current = "";
  }, []);

  useEffect(() => {
    const show = (e: Event) => {
      leadHref.current = (e as CustomEvent<{ leadHref?: string }>).detail?.leadHref || "";
      setShown((n) => n + 1);
      setOpen(true);
    };
    // Back button while the popup is open: just close it
    const onPop = () => {
      if (leadHref.current && window.location.href !== leadHref.current) {
        leadHref.current = "";
        setOpen(false);
      }
    };
    window.addEventListener(SHOW_THANK_YOU, show);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener(SHOW_THANK_YOU, show);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(close, CLOSE_MS);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, shown, close]);

  if (!open) return null;

  return (
    <div
      key={shown}
      role="dialog"
      aria-modal="true"
      aria-labelledby="thank-you-title"
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4 font-sans"
      style={{ animation: "ty-fade .25s ease-out both" }}
      onClick={close}
    >
      <style>{`
        @keyframes ty-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes ty-pop { from { transform: translateY(12px) scale(.96); opacity: 0; } to { transform: none; opacity: 1; } }
        @keyframes ty-draw { to { stroke-dashoffset: 0; } }
        @keyframes ty-bar { from { transform: scaleX(1); } to { transform: scaleX(0); } }
        @media (prefers-reduced-motion: reduce) { .ty-anim { animation: none !important; stroke-dashoffset: 0 !important; } }
      `}</style>
      <div
        className="ty-anim relative w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-[#0c0c0c] px-8 pt-10 pb-9 text-center text-white shadow-[0_40px_80px_-30px_rgba(0,177,79,0.45)]"
        style={{ animation: "ty-pop .4s cubic-bezier(.22,1,.36,1) both" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 w-64 h-32 rounded-full bg-[#00b14f]/20 blur-3xl" />
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="absolute right-4 top-4 flex w-8 h-8 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white"
        >
          <FiX className="w-4 h-4" />
        </button>

        {/* Check: the circle shows, then the tick draws */}
        <span className="relative mx-auto flex w-16 h-16 items-center justify-center rounded-full bg-[#00b14f]/12 ring-1 ring-[#00b14f]/40">
          <svg viewBox="0 0 24 24" className="w-8 h-8" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#00e676" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="24" strokeDashoffset="24" className="ty-anim" style={{ animation: "ty-draw .45s ease-out .25s forwards" }} />
          </svg>
        </span>
        <h2 id="thank-you-title" className="relative mt-6 text-4xl font-bold tracking-tight">
          Thank you<span className="text-[#00b14f]">.</span>
        </h2>
        <p className="relative mt-3 text-sm text-white/55">Our team will contact you shortly.</p>

        {/* Shrinks over the 2 seconds until the popup closes */}
        <span
          aria-hidden="true"
          className="ty-anim absolute bottom-0 left-0 right-0 h-1 origin-left bg-[#00b14f]"
          style={{ animation: `ty-bar ${CLOSE_MS}ms linear forwards` }}
        />
      </div>
    </div>
  );
}
