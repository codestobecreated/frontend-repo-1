"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { CONSENT_CHANGED, OPEN_COOKIE_SETTINGS, applyConsent, readConsent } from "@/app/ui/analytics";

const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  window.addEventListener(CONSENT_CHANGED, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CONSENT_CHANGED, cb);
  };
};

// Cookie banner: shown until the visitor picks Accept or Reject. The choice is stored in localStorage and
// passed to Google Consent Mode v2 (see #consent-default in app/layout.tsx). The footer's "Cookie Settings" link reopens it.
export default function CookieConsent() {
  // "server" during SSR/hydration so the banner never renders into the static HTML
  const consent = useSyncExternalStore(subscribe, () => readConsent() ?? "none", () => "server");
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const reopen = () => setReopened(true);
    window.addEventListener(OPEN_COOKIE_SETTINGS, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, reopen);
  }, []);

  if (consent === "server" || (consent !== "none" && !reopened)) return null;

  const choose = (choice: "granted" | "denied") => {
    applyConsent(choice);
    setReopened(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
      className="fixed inset-x-3 bottom-3 sm:inset-x-auto sm:left-5 sm:bottom-5 sm:max-w-md z-[60] rounded-2xl border border-white/10 bg-[#0d0d0d]/95 backdrop-blur-md p-5 text-white shadow-[0_20px_60px_rgba(0,0,0,0.5)] font-sans"
    >
      <p className="text-sm font-bold">We use cookies</p>
      <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
        We use cookies for analytics to understand how visitors use our site and to improve it. You can accept or reject them; the site works either way. See our{" "}
        <Link href="/privacy-policy" className="text-[#00b14f] hover:underline">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="mt-4 flex gap-2.5">
        <button
          type="button"
          onClick={() => choose("granted")}
          className="flex-1 rounded-full bg-[#00b14f] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#009b45] transition-colors"
        >
          Accept all
        </button>
        <button
          type="button"
          onClick={() => choose("denied")}
          className="flex-1 rounded-full border border-white/20 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10 transition-colors"
        >
          Reject
        </button>
      </div>
    </div>
  );
}
