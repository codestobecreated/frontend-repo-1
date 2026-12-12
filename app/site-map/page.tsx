import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, breadcrumbJsonLd, fetchApiList, slugify } from "@/app/ui/seo";
import { Band, JsonLd, LandingHero } from "@/app/ui/landing";
import {
  CITIES,
  CORRIDORS,
  MIN_STATIONS_PER_PAGE,
  ROUTES,
  loadGeoStations,
  localityPages,
  stationPath,
  stationsNearCity,
  stationsOnCorridor,
} from "@/app/ui/geo";
import { HOST_VENUES } from "@/app/ui/hostVenues";
import { EV_MODELS } from "@/app/ui/evModels";

export const dynamic = "force-static";

const URL = `${SITE_URL}/site-map`;
const TITLE = "Site Map – All Relux Electric Pages";
const DESCRIPTION = "Every page on the Relux Electric website: EV charging stations by city and highway, franchise and business models, car charging guides, tools and blogs.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric", images: [OG_IMAGE_URL] },
};

type Item = { href: string; label: string };

// A plain-HTML index of the site: gives every landing page an internal link (the footer only carries the main pages)
// and lets visitors and crawlers reach any page in two clicks.
function Section({ title, items }: { title: string; items: Item[] }) {
  if (!items.length) return null;
  return (
    <section className="mb-10">
      <h2 className="text-lg md:text-xl font-black text-black mb-3">
        {title} <span className="text-sm font-semibold text-zinc-400">({items.length})</span>
      </h2>
      <ul className="columns-1 sm:columns-2 lg:columns-3 gap-8 text-sm">
        {items.map((i) => (
          <li key={i.href} className="break-inside-avoid py-1">
            <Link href={i.href} className="text-zinc-700 hover:text-[#00964a] hover:underline">
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const byLabel = (a: Item, b: Item) => a.label.localeCompare(b.label);

export default async function SiteMapPage() {
  const stations = await loadGeoStations();
  const blogs = await fetchApiList<{ slug?: string; title?: string; id?: number | string; is_published?: boolean }>("/api/blogs/");

  const business: Item[] = [
    { href: "/business", label: "Business overview" },
    { href: "/business/franchise", label: "EV charging station franchise" },
    { href: "/ev-charging-station-business-tamil-nadu", label: "EV charging station business in Tamil Nadu" },
    { href: "/business/zero-investment", label: "Zero investment hosting" },
    { href: "/business/caas", label: "Charger as a Service (CaaS)" },
    { href: "/business/refundable-franchise", label: "Refundable franchise" },
    { href: "/business/compare", label: "Compare business models" },
    { href: "/business/dealership", label: "Dealership programme" },
    { href: "/business/fleet-charging", label: "Fleet charging" },
    { href: "/business/fleet-charging/electric-bus", label: "Electric bus depot charging" },
    { href: "/business/fleet-charging/cab-fleets", label: "Cab fleet charging" },
    { href: "/business/fleet-charging/logistics-trucks", label: "Delivery fleet & truck charging" },
    { href: "/business/service", label: "Installation & maintenance" },
    { href: "/business/products", label: "EV charger hardware & products" },
    { href: "/ev-charging-station-cost", label: "EV charging station cost" },
    { href: "/solar-ev-charging-station", label: "Solar EV charging station" },
    { href: "/franchise-verification", label: "Verify franchise offers" },
  ];

  const host: Item[] = [{ href: "/host", label: "Host an EV charger" }, ...HOST_VENUES.map((v) => ({ href: `/host/${v.slug}`, label: `EV charger for ${v.name.toLowerCase()}` }))];

  const network: Item[] = [
    { href: "/locations", label: "Station map" },
    { href: "/ev-charging-stations", label: "Stations by city" },
    ...CITIES.filter((c) => stationsNearCity(stations, c).length >= MIN_STATIONS_PER_PAGE).map((c) => ({ href: `/ev-charging-stations/${c.slug}`, label: `EV charging stations in ${c.name}` })),
    { href: "/highway-ev-charging", label: "Highway EV charging" },
    ...CORRIDORS.filter((c) => stationsOnCorridor(stations, c).length >= MIN_STATIONS_PER_PAGE).map((c) => ({ href: `/highway-ev-charging/${c.slug}`, label: `EV charging on ${c.name}` })),
    ...localityPages(stations).map((p) => ({ href: `/ev-charging-near/${p.locality.slug}`, label: `EV charging near ${p.locality.name}` })),
    ...ROUTES.map((r) => ({ href: `/route/${r.slug}`, label: `${r.from} to ${r.to} by EV` })),
  ];

  const stationItems: Item[] = stations.map((s) => ({ href: stationPath(s), label: `${s.name}, ${s.city}` })).sort(byLabel);

  const drivers: Item[] = [
    { href: "/app", label: "Relux Electric app" },
    { href: "/how-to-charge", label: "How to charge" },
    { href: "/pricing", label: "Charging price" },
    { href: "/charge", label: "Charging by car" },
    ...EV_MODELS.map((m) => ({ href: `/charge/${m.slug}`, label: `${m.brand} ${m.model} charging` })),
    { href: "/tools/charging-time-calculator", label: "Charging time calculator" },
    { href: "/tools/ev-savings-calculator", label: "EV vs petrol calculator" },
    { href: "/guides/ev-charger-types-india", label: "Charger types guide" },
    { href: "/glossary", label: "EV charging glossary" },
    { href: "/tamil-nadu-ev-policy", label: "Tamil Nadu EV policy" },
    { href: "/impact", label: "EV CO₂ savings" },
    { href: "/unified-bharat-echarge", label: "Unified Bharat e-Charge (UBC)" },
  ];

  const seen = new Set<string>();
  const blogItems: Item[] = blogs
    .filter((b) => b.is_published !== false)
    .map((b) => ({ href: `/activity-hub/blogs/${(b.slug || "").trim() || slugify(b.title || String(b.id))}`, label: b.title || "Blog" }))
    .filter((b) => (seen.has(b.href) ? false : (seen.add(b.href), true)));

  const company: Item[] = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About Relux Electric" },
    { href: "/contact", label: "Contact" },
    { href: "/faq", label: "FAQ" },
    { href: "/activity-hub", label: "Activity hub" },
    { href: "/activity-hub/blogs", label: "Blogs" },
    { href: "/activity-hub/videos", label: "Videos" },
    { href: "/privacy-policy", label: "Privacy policy" },
    { href: "/terms-conditions", label: "Terms & conditions" },
  ];

  return (
    <main className="bg-white">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [breadcrumbJsonLd([{ name: "Home", url: `${SITE_URL}/` }, { name: "Site map", url: URL }])],
        }}
      />
      <LandingHero
        eyebrow="Site map"
        title="All Relux Electric"
        highlight="pages"
        intro="Every page on the site in one place: charging stations, business models, guides and tools."
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Site map", href: "/site-map" },
        ]}
      />
      <Band title="Browse the site">
        <Section title="Business & franchise" items={business} />
        <Section title="Host a charger" items={host} />
        <Section title="Charging network" items={network} />
        <Section title="Charging stations" items={stationItems} />
        <Section title="For EV drivers" items={drivers} />
        <Section title="Blogs" items={blogItems} />
        <Section title="Company" items={company} />
      </Band>
    </main>
  );
}
