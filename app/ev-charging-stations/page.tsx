import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, breadcrumbJsonLd } from "@/app/ui/seo";
import { CITIES, CITY_RADIUS_KM, MIN_STATIONS_PER_PAGE, loadGeoStations, stationsNearCity } from "@/app/ui/geo";
import { stationsByState } from "@/app/ui/llms";
import { Band, CtaBand, JsonLd, LandingHero, LinkList, StatRow } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/ev-charging-stations`;
const TITLE = "EV Charging Stations in Chennai, Salem & More | Relux";
const DESCRIPTION =
  "Find Relux EV charging stations by city – Chennai, Salem, Coimbatore, Puducherry, Hyderabad and Chandigarh. 24x7 CCS2 fast chargers.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["EV charging station near me", "EV charging station Chennai", "EV charging Salem", "EV charging Coimbatore", "EV charging Puducherry", "EV charging Tamil Nadu", "DC fast charger near me"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};

export default async function CitiesHubPage() {
  const stations = await loadGeoStations();
  const cities = CITIES.map((c) => ({ city: c, count: stationsNearCity(stations, c).length })).filter((c) => c.count >= MIN_STATIONS_PER_PAGE);
  const states = stationsByState(stations);
  const open247 = stations.filter((s) => /24\s*x\s*7/i.test(s.operating_hours || "")).length;

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${URL}#webpage`,
        url: URL,
        name: "Relux EV charging stations by city",
        description: DESCRIPTION,
        publisher: { "@id": ORG_ID },
        hasPart: cities.map(({ city }) => ({ "@type": "WebPage", name: `EV charging stations in ${city.name}`, url: `${URL}/${city.slug}` })),
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "EV charging stations", url: URL },
      ]),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="EV charging near you"
        title="Relux EV charging stations"
        highlight="by city"
        intro={`${stations.length} EV charging stations across ${states.length} states and union territories — pick your city to see the nearest locations.`}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "EV charging stations", href: "/ev-charging-stations" },
        ]}
        cta={{ label: "Open the live map", href: "/locations" }}
      />

      <Band title="The Relux network at a glance">
        <StatRow
          stats={[
            { value: String(stations.length), label: "Listed stations" },
            { value: String(states.length), label: "States & UTs" },
            { value: String(states[0]?.items.length ?? 0), label: `Stations in ${states[0]?.state ?? "Tamil Nadu"}` },
            { value: "24x7", label: open247 === stations.length ? "Open hours" : `Open hours · ${open247} of ${stations.length} stations` },
          ]}
        />
      </Band>

      <Band tone="dark" title="Choose your city" lead={`Find Relux stations within ${CITY_RADIUS_KM}km of the city centre.`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cities.map(({ city, count }) => (
            <Link key={city.slug} href={`/ev-charging-stations/${city.slug}`} className="block bg-[#1a1c23] border border-white/10 hover:border-[#00b14f]/50 rounded-3xl p-6 transition-colors">
              <p className="text-[#00b14f] text-xs font-black uppercase tracking-widest">{city.state}</p>
              <h2 className="text-xl font-black text-white mt-2">EV charging in {city.name}</h2>
              <p className="text-white/60 text-sm mt-2">{city.nearby}</p>
              <p className="text-white font-bold text-sm mt-4">{count} stations →</p>
            </Link>
          ))}
        </div>
      </Band>

      <Band title="Stations by state">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {states.map((g) => (
            <div key={g.state} className="rounded-2xl border border-black/10 p-4">
              <p className="font-black text-black">{g.state}</p>
              <p className="text-sm text-zinc-600">{g.items.length} station{g.items.length === 1 ? "" : "s"}</p>
            </div>
          ))}
        </div>
      </Band>

      <Band title="On a road trip?">
        <LinkList
          links={[{ href: "/highway-ev-charging", label: "Highway EV charging", text: "Toll-plaza and highway fast chargers by corridor" }]}
        />
      </Band>

      <CtaBand
        title="No Relux charger in your area yet?"
        text="Host one on your land with zero investment, or own a station through the franchise."
        primary={{ label: "Host a charger", href: "/business/zero-investment" }}
        secondary={{ label: "Franchise models", href: "/business/franchise" }}
      />
    </main>
  );
}
