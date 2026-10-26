import { BASE_URL, SITE_URL } from "@/app/ui/baceurl";

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const LOGO_URL = `${SITE_URL}/assets/relux-electric-logo.png`;
export const OG_IMAGE_URL = `${SITE_URL}/assets/relux-electric-og.jpg`;

// Serialise JSON-LD for a <script> tag; escaping "<" stops "</script>" breaking out of it.
export function jsonLdHtml(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

// Search results show about 60 title characters and 155-160 description characters; longer text is cut off
// mid-word. Templates built from backend data (station names, blog text) go through these as a safety net.
export const MAX_TITLE = 60;
export const MAX_DESCRIPTION = 158;

export function fitTitle(title: string): string {
  const t = title.replace(/\s+/g, " ").trim();
  if (t.length <= MAX_TITLE) return t;
  const short = t.replace(/\s*\|\s*Relux Electric$/, " | Relux");
  if (short.length <= MAX_TITLE) return short;
  const m = short.match(/^(.*?)(\s*\|\s*Relux)$/);
  const main = m ? m[1] : short;
  const suffix = m ? " | Relux" : "";
  const room = MAX_TITLE - suffix.length;
  const cut = main.slice(0, room + 1);
  const atWord = cut.lastIndexOf(" ") > room * 0.6 ? cut.slice(0, cut.lastIndexOf(" ")) : main.slice(0, room);
  return `${atWord.replace(/[\s–—\-:,&|(/]+$/, "")}${suffix}`;
}

export function fitDescription(description: string): string {
  const d = description.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (d.length <= MAX_DESCRIPTION) return d;
  const window = d.slice(0, MAX_DESCRIPTION);
  // Prefer ending on a full sentence when that still leaves a useful snippet
  const sentenceEnd = Math.max(window.lastIndexOf(". "), window.lastIndexOf("! "), window.lastIndexOf("? "));
  if (sentenceEnd >= 90) return window.slice(0, sentenceEnd + 1);
  const atWord = window.slice(0, MAX_DESCRIPTION - 1);
  return `${atWord.slice(0, atWord.lastIndexOf(" ")).replace(/[\s,;:–—\-(]+$/, "")}…`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const locationSlug = (name: string, city: string) => slugify(`${name}-${city}`);

export function absoluteMediaUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (path.startsWith("http")) return path;
  return `${BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

function apiItems<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object" && Array.isArray((data as { results?: T[] }).results)) {
    return (data as { results: T[] }).results;
  }
  return [];
}

// Build-time fetch of a backend list endpoint; returns [] when the backend is unreachable.
export async function fetchApiList<T>(path: string): Promise<T[]> {
  try {
    // no-store: otherwise Next's fetch cache (.next/cache) can feed a later build stale station/blog data.
    const res = await fetch(new URL(path, BASE_URL).toString(), { cache: "no-store" });
    if (!res.ok) return [];
    return apiItems<T>(await res.json());
  } catch {
    return [];
  }
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function faqJsonLd(id: string, faqs: { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    "@id": id,
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
}
