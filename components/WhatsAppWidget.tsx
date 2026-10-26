"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { CONSENT_CHANGED, readConsent } from "@/app/ui/analytics";

const WA_NUMBER = "919884866993";
const waLink = (text: string) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
const WA_URL = waLink("Hi Relux Electric, I'd like to know more about your EV charging solutions.");
// Quick replies open WhatsApp with the enquiry already typed, so the sales team knows the topic.
const QUICK_REPLIES = [
  { label: "Franchise enquiry", text: "Hi Relux Electric, I'm interested in an EV charging station franchise." },
  { label: "Host a charger (zero investment)", text: "Hi Relux Electric, I'd like to host an EV charger on my property." },
  { label: "Charger as a Service", text: "Hi Relux Electric, I'd like to know about Charger as a Service (CaaS)." },
];
const DISMISS_KEY = "relux_wa_welcome_dismissed";
const HIDDEN_ROUTES = ["/locations", "/admin-panel", "/founder-panel", "/agent-panel"];

// Same store the cookie banner uses: lets the button move above the banner while it is open on phones.
const subscribeConsent = (cb: () => void) => {
  window.addEventListener("storage", cb);
  window.addEventListener(CONSENT_CHANGED, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CONSENT_CHANGED, cb);
  };
};

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.933 3.659 1.422 5.635 1.423h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

/**
 * Floating WhatsApp button with a chat-style welcome bubble.
 * The bubble pops up a few seconds after the page opens, shows a short "typing" animation, then the welcome
 * message. On phones it waits for the cookie choice so the two never stack; on wider screens they sit on
 * opposite corners, so it shows straight away. Closing it with ✕ hides it for the rest of the visit.
 */
export default function WhatsAppWidget() {
  const pathname = usePathname() || "/";
  const consent = useSyncExternalStore(subscribeConsent, () => readConsent() ?? "none", () => "server");
  const [bubble, setBubble] = useState<"hidden" | "typing" | "message">("hidden");
  const [closed, setClosed] = useState(false);

  const cookieBannerOpen = consent === "none";
  const hidden = HIDDEN_ROUTES.some((p) => pathname === p || pathname.startsWith(p + "/"));

  useEffect(() => {
    if (hidden || consent === "server") return;
    if (cookieBannerOpen && window.matchMedia("(max-width: 639px)").matches) return;
    let dismissed = false;
    try {
      dismissed = window.sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      // Storage blocked: just show the bubble
    }
    if (dismissed) return;
    const t1 = setTimeout(() => setBubble("typing"), 2500);
    const t2 = setTimeout(() => setBubble("message"), 3600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [hidden, consent, cookieBannerOpen]);

  if (hidden) return null;

  // Opening the chat just closes the bubble; only ✕ keeps it closed for the rest of the visit.
  const hideBubble = () => {
    setBubble("hidden");
    setClosed(true);
  };

  const dismiss = () => {
    setBubble("hidden");
    setClosed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
  };

  return (
    <div
      className={`fixed right-4 sm:right-6 z-50 flex flex-col items-end gap-2.5 transition-[bottom] duration-500 ${
        cookieBannerOpen ? "bottom-[13.5rem] sm:bottom-6" : "bottom-4 sm:bottom-6"
      }`}
    >
      <style>{`
        @keyframes waPop { 0% { opacity: 0; transform: translateY(10px) scale(.96); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes waRing { 0% { transform: scale(1); opacity: .35; } 70%, 100% { transform: scale(1.45); opacity: 0; } }
        @keyframes waDot { 0%, 60%, 100% { transform: translateY(0); opacity: .35; } 30% { transform: translateY(-3px); opacity: 1; } }
        .wa-pop { animation: waPop .35s ease-out both; }
        .wa-ring { animation: waRing 3s ease-out infinite; }
        .wa-dot { animation: waDot 1s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .wa-pop, .wa-ring, .wa-dot { animation: none !important; } }
      `}</style>

      {bubble !== "hidden" && (
        <div
          role="dialog"
          aria-label="Message from Relux Electric"
          className="wa-pop w-[272px] overflow-hidden rounded-2xl border border-black/5 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.25)] font-sans"
        >
          {/* Header: Relux brand */}
          <div className="flex items-center gap-2.5 bg-black px-3.5 py-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/relux-electric-india-logo.svg" alt="Relux Electric logo" className="h-6 w-auto" />
            <span className="ml-auto flex items-center gap-1.5 text-[10px] font-medium text-white/70">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00b14f]" />
              {bubble === "typing" ? "typing…" : "Online"}
            </span>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Close message"
              className="ml-1 w-6 h-6 rounded-full flex items-center justify-center text-white/60 hover:bg-white/10 hover:text-white transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="px-3.5 pt-3 pb-3.5">
            {bubble === "typing" ? (
              <div className="inline-flex items-center gap-1 rounded-xl rounded-tl-sm bg-zinc-100 px-3 py-2.5">
                <span className="wa-dot w-1.5 h-1.5 rounded-full bg-zinc-500" />
                <span className="wa-dot w-1.5 h-1.5 rounded-full bg-zinc-500" style={{ animationDelay: ".15s" }} />
                <span className="wa-dot w-1.5 h-1.5 rounded-full bg-zinc-500" style={{ animationDelay: ".3s" }} />
              </div>
            ) : (
              <div className="wa-pop">
                <p className="rounded-xl rounded-tl-sm bg-zinc-100 px-3 py-2 text-[12.5px] leading-relaxed text-zinc-800">
                  Hello 👋 Welcome to <span className="font-semibold text-black">Relux Electric</span>. How can we help your business today?
                </p>
                <div className="mt-2 flex flex-col gap-1.5">
                  {QUICK_REPLIES.map((q) => (
                    <a
                      key={q.label}
                      href={waLink(q.text)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={hideBubble}
                      className="group flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 text-[12px] font-semibold text-zinc-800 hover:border-[#00b14f] hover:text-[#00964a] transition-colors"
                    >
                      {q.label}
                      <span className="text-zinc-400 group-hover:text-[#00b14f] transition-colors" aria-hidden="true">→</span>
                    </a>
                  ))}
                </div>
                <a
                  href={WA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={hideBubble}
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#00964a] hover:underline"
                >
                  <WhatsAppIcon className="w-3 h-3" />
                  Something else? Chat with us
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating button */}
      <a
        href={WA_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact Relux Electric on WhatsApp"
        onClick={hideBubble}
        className="relative w-12 h-12 bg-[#25D366] rounded-full flex items-center justify-center text-white shadow-[0_4px_14px_rgba(0,0,0,0.25)] hover:scale-105 active:scale-95 transition-transform duration-200"
      >
        {!closed && <span className="wa-ring absolute inset-0 rounded-full bg-[#25D366]" aria-hidden="true" />}
        <WhatsAppIcon className="relative w-6 h-6" />
      </a>
    </div>
  );
}
