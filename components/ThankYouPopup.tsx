"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { FiX } from "react-icons/fi";
import { SHOW_THANK_YOU } from "@/app/ui/analytics";

const CLOSE_MS = 2000;
const isLeadFlag = (key: string) => key.endsWith("-lead-submitted");

/**
 * Small "Thank you" notification at the top right, shown whenever the URL carries a lead flag such as
 * ?franchise-enquiry-lead-submitted: after a form submit (see showThankYou), on a direct visit or a link.
 * It closes after 2 seconds and the URL goes back to the page without the flag: a step back after a submit,
 * otherwise the flag is removed in place.
 */
export default function ThankYouPopup() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  // The lead URL being shown for ("" when the URL has no lead flag)
  const leadKey = [...searchParams.keys()].some(isLeadFlag) ? `${pathname}?${query}` : "";
  const [dismissed, setDismissed] = useState("");
  const submittedHref = useRef(""); // URL pushed by showThankYou
  const open = leadKey !== "" && leadKey !== dismissed;

  useEffect(() => {
    const onSubmit = (e: Event) => {
      submittedHref.current = (e as CustomEvent<{ leadHref?: string }>).detail?.leadHref || "";
      setDismissed(""); // a second submit on the same page shows it again
    };
    window.addEventListener(SHOW_THANK_YOU, onSubmit);
    return () => window.removeEventListener(SHOW_THANK_YOU, onSubmit);
  }, []);

  const close = useCallback(() => {
    setDismissed(leadKey);
    const href = window.location.href;
    if (submittedHref.current === href) {
      // After a submit: step back to the page's own URL
      submittedHref.current = "";
      window.history.back();
      return;
    }
    // Direct visit or link: remove the flag in place
    const url = new URL(href);
    [...url.searchParams.keys()].filter(isLeadFlag).forEach((k) => url.searchParams.delete(k));
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, [leadKey]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(close, CLOSE_MS);
    return () => clearTimeout(timer);
  }, [open, close]);

  if (!open) return null;

  return (
    <div
      key={leadKey}
      role="status"
      aria-live="polite"
      className="ty-anim fixed top-24 right-4 left-4 sm:left-auto sm:w-80 z-[200] overflow-hidden rounded-2xl border border-[#00b14f]/30 bg-[#0c0c0c]/95 backdrop-blur-md text-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8),0_0_30px_-10px_rgba(0,177,79,0.5)] font-sans"
      style={{ animation: "ty-in .4s cubic-bezier(.22,1,.36,1) both" }}
    >
      <style>{`
        @keyframes ty-in { from { transform: translateX(24px); opacity: 0; } to { transform: none; opacity: 1; } }
        @keyframes ty-draw { to { stroke-dashoffset: 0; } }
        @keyframes ty-bar { from { transform: scaleX(1); } to { transform: scaleX(0); } }
        @media (prefers-reduced-motion: reduce) { .ty-anim { animation: none !important; stroke-dashoffset: 0 !important; } }
      `}</style>
      <div className="flex items-center gap-3 p-4 pr-11">
        {/* Check: the circle shows, then the tick draws */}
        <span className="flex w-10 h-10 shrink-0 items-center justify-center rounded-full bg-[#00b14f]/15 ring-1 ring-[#00b14f]/40">
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#00e676" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="24" strokeDashoffset="24" className="ty-anim" style={{ animation: "ty-draw .4s ease-out .2s forwards" }} />
          </svg>
        </span>
        <span className="min-w-0">
          <span className="block text-base font-bold leading-tight">
            Thank you<span className="text-[#00b14f]">!</span>
          </span>
          <span className="mt-0.5 block text-xs text-white/55">Our team will contact you shortly.</span>
        </span>
      </div>
      <button
        type="button"
        aria-label="Close"
        onClick={close}
        className="absolute right-2.5 top-2.5 flex w-7 h-7 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white"
      >
        <FiX className="w-4 h-4" />
      </button>
      {/* Shrinks over the 2 seconds until the notification closes */}
      <span
        aria-hidden="true"
        className="ty-anim absolute bottom-0 left-0 right-0 h-0.5 origin-left bg-[#00b14f]"
        style={{ animation: `ty-bar ${CLOSE_MS}ms linear forwards` }}
      />
    </div>
  );
}
