import { SITE_URL } from "@/app/ui/baceurl";
import { fetchApiList, locationSlug, slugify } from "@/app/ui/seo";
import { DEFAULT_MODELS } from "@/app/business/franchise/include/franchiseModelsData";
import { ALL_FAQS } from "@/app/faq/include/faqData";

// Every fact here is taken from what the site already shows (franchise cards and terms, About page, /faq,
// station data), so answer engines quote the same numbers a visitor sees.

type Station = { name: string; city: string; state?: string; address?: string; charger_connector?: string; charger_power?: string; charger_count?: number; operating_hours?: string; pricing_text?: string };
type Blog = { slug?: string; title?: string; excerpt?: string; is_published?: boolean };

const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());
// The API mixes "Tamilnadu" / "Tamil Nadu" etc.; group on a normalised key.
const stateKey = (s?: string) => (s || "Other").replace(/\s+/g, "").toLowerCase();
const STATE_NAMES: Record<string, string> = { tamilnadu: "Tamil Nadu", himachalpradesh: "Himachal Pradesh", andhrapradesh: "Andhra Pradesh", westbengal: "West Bengal" };

export const SUMMARY =
  "Relux Electric (RELUX ELECTRIC PRIVATE LIMITED) is a Chennai-based EV charging company. It runs a public DC fast-charging network across India and offers EV charging station franchises, a zero-investment host programme and Charger as a Service (CaaS). Relux began operations in 2009 and entered EV charging in 2012.";

export const FACTS = [
  "Legal name: RELUX ELECTRIC PRIVATE LIMITED (brand: Relux Electric)",
  "Headquarters: No:16/8, PRV Towers, Ground floor, Grand Southern Trunk Rd, Ramapuram, Guindy, Chennai, Tamil Nadu 600032, India",
  "Phone: +91-9884866993 · Email: enquiry@reluxelectric.com",
  "Operations began: 2009 · Entered EV charging: 2012",
  "Scale: 1,000+ installations, 13+ states, ~₹250 crore project funding raised",
  "Public-sector work: 500 stations planned under the TNGECL (Tamil Nadu) rollout; 9 public charging sites with Greater Chennai Corporation (GCC), including Marina Beach and Besant Nagar Beach",
  "Driver app: Relux Electric app on Android (https://play.google.com/store/apps/details?id=com.namp.relux) and iOS (https://apps.apple.com/in/app/relux-electric/id1552174323)",
  "Standards: chargers are ARAI certified with IP55/IP66 protection; installations follow Ministry of Power EV charging guidelines; stations run on the cloud CMS + Relux app for monitoring, payments and uptime",
];

export const FRANCHISE_TERMS = [
  "Expected ROI period: 3–5 years, depending on traffic, location, electricity tariff and charger utilisation (an ROI calculator is on the franchise page).",
  "Relux first assesses the proposed site and gives feasibility guidance.",
  "Chargers are sourced exclusively through Relux; canopy and branding follow Relux CI standards (no third-party logos).",
  "Two-year warranty and maintenance from Relux from the date of purchase.",
  "The franchisee must maintain 24×7 three-phase power with adequate sanctioned load.",
  "All transactions are GST billed; payment by RTGS/bank transfer only; 100% advance before charger procurement and dispatch.",
];

export const PROGRAMS = [
  { name: "EV Charging Station Franchise", path: "/business/franchise", text: "You invest in and own a Relux-branded DC fast-charging station; Relux supplies chargers, CMS software, installation and support." },
  { name: "Zero Investment host programme", path: "/business/zero-investment", text: "Landowners, hotels, highway restaurants and malls provide space; Relux funds and owns 100% of the station, handles installation, operations and maintenance, and the host earns a revenue share from every charging session." },
  { name: "Charger as a Service (CaaS)", path: "/business/caas", text: "Lease and own your EV charger: you build the location (power connection and civil work), Relux provides the charger, installation, maintenance, software, customer support and ongoing support, and you keep the charging revenue." },
  { name: "Turnkey EV charging services", path: "/business/service", text: "Site assessment, charging infrastructure, installation and commissioning, and operations & maintenance for businesses and fleets." },
];

export async function loadStations() {
  const stations = await fetchApiList<Station>("/api/locations/");
  return stations.filter((s) => s.name && s.city);
}

export async function loadBlogs() {
  const blogs = await fetchApiList<Blog>("/api/blogs/");
  return blogs
    .filter((b) => b.title && b.is_published !== false)
    .map((b) => ({ ...b, slug: b.slug?.trim() || slugify(b.title!) }));
}

export function stationsByState(stations: Station[]) {
  const groups = new Map<string, { state: string; items: Station[] }>();
  for (const s of stations) {
    const key = stateKey(s.state);
    const state = STATE_NAMES[key] || titleCase((s.state || "Other").trim());
    if (!groups.has(key)) groups.set(key, { state, items: [] });
    groups.get(key)!.items.push(s);
  }
  return [...groups.values()].sort((a, b) => b.items.length - a.items.length);
}

export const stationUrl = (s: Station) => `${SITE_URL}/locations/${locationSlug(s.name, s.city)}`;

export function modelLines() {
  return DEFAULT_MODELS.map(
    (m) =>
      `- **${m.title} (${m.capacity})**: investment ${m.price}; space ${m.space}; ${m.desc} Illustrative figures shown on the site: ${m.units}, income ${m.income}, returns ${m.returns}.`
  );
}

export function faqSections() {
  const labels: Record<string, string> = {
    find_station: "Finding a charging station",
    process_tariff: "Charging process & tariff",
    app_account: "App & account",
    rfid_autocharge: "RFID & AutoCharge",
    payments_refunds: "Payments & refunds",
    franchise_zero: "Franchise & Zero Investment",
    vehicle_compatibility: "Vehicle compatibility (cars, buses, trucks)",
    host_station: "Hosting a station on your land",
  };
  const order = Object.keys(labels);
  return order
    .map((cat) => ({ title: labels[cat], items: ALL_FAQS.filter((f) => f.category === cat) }))
    .filter((g) => g.items.length);
}
