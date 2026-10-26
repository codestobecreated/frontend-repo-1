"use client";

import { useEffect } from "react";
import { trackEvent } from "@/app/ui/analytics";

// Site-wide GA4 events for contact clicks: one delegated listener instead of editing every link.
export default function AnalyticsEvents() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const page_path = window.location.pathname;
      if (href.startsWith("tel:")) trackEvent("click_call", { phone: href.slice(4), page_path });
      else if (href.startsWith("mailto:")) trackEvent("click_email", { email: href.slice(7).split("?")[0], page_path });
      else if (/wa\.me|api\.whatsapp\.com/.test(href)) trackEvent("click_whatsapp", { page_path });
      else if (/play\.google\.com\/store\/apps/.test(href)) trackEvent("click_app_download", { store: "google_play", page_path });
      else if (/apps\.apple\.com/.test(href)) trackEvent("click_app_download", { store: "app_store", page_path });
      else if (/google\.com\/maps|maps\.app\.goo\.gl|goo\.gl\/maps/.test(href)) trackEvent("click_directions", { page_path });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
