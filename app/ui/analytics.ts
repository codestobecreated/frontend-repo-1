// Google Analytics (GA4) helpers. gtag is defined by the consent-default script in app/layout.tsx,
// so these calls are safe before gtag.js has loaded; events queue in dataLayer until it does.

export const CONSENT_KEY = "relux_cookie_consent";
export type ConsentChoice = "granted" | "denied";

type Gtag = (...args: unknown[]) => void;
type ClarityFn = (...args: unknown[]) => void;
type Fbq = (...args: unknown[]) => void;

function gtag(...args: unknown[]) {
  if (typeof window === "undefined") return;
  const g = (window as unknown as { gtag?: Gtag }).gtag;
  if (g) g(...args);
}

export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  gtag("event", name, params);
}

// Fired only after a lead form gets a successful response from the backend.
export function trackLead(formName: string) {
  trackEvent("generate_lead", { form_name: formName, page_path: typeof window !== "undefined" ? window.location.pathname : "" });
}

export function readConsent(): ConsentChoice | null {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

// Saves the visitor's choice and passes it to Google Consent Mode v2, Microsoft Clarity and the Meta pixel.
export function applyConsent(choice: ConsentChoice) {
  try {
    window.localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Private mode: the choice still applies for this page view
  }
  gtag("consent", "update", {
    ad_storage: choice,
    ad_user_data: choice,
    ad_personalization: choice,
    analytics_storage: choice,
  });
  const w = window as unknown as { clarity?: ClarityFn; fbq?: Fbq };
  w.clarity?.("consentv2", { ad_Storage: choice, analytics_Storage: choice });
  w.fbq?.("consent", choice === "granted" ? "grant" : "revoke");
  if (choice === "granted") trackEvent("cookie_consent_granted");
  window.dispatchEvent(new Event(CONSENT_CHANGED));
}

export const OPEN_COOKIE_SETTINGS = "relux:open-cookie-settings";
export const CONSENT_CHANGED = "relux:consent-changed";
