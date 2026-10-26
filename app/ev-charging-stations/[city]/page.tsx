import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, faqJsonLd, fitTitle, fitDescription } from "@/app/ui/seo";
import { CITIES, CITY_RADIUS_KM, CORRIDORS, MIN_STATIONS_PER_PAGE, loadGeoStations, localityPages, maxKw, stationPath, stationsNearCity, stationsOnCorridor } from "@/app/ui/geo";
import { Band, CtaBand, Faq, JsonLd, LandingHero, LinkList, StatRow, StationGrid } from "@/app/ui/landing";

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = { params: Promise<{ city: string }> };

export async function generateStaticParams() {
  const stations = await loadGeoStations();
  return CITIES.filter((c) => stationsNearCity(stations, c).length >= MIN_STATIONS_PER_PAGE).map((c) => ({ city: c.slug }));
}

async function load(slug: string) {
  const city = CITIES.find((c) => c.slug === slug);
  if (!city) return null;
  const stations = await loadGeoStations();
  const items = stationsNearCity(stations, city);
  // Corridors that pass within the city radius, for the "drive out of the city" links.
  const corridors = CORRIDORS.filter((c) => stationsOnCorridor(stations, c).length >= MIN_STATIONS_PER_PAGE && (c.route.includes(city.name) || c.towns.some((t) => city.nearby.includes(t))));
  // Only link to city pages that exist (enough stations).
  const otherCities = CITIES.filter((c) => c.slug !== city.slug && stationsNearCity(stations, c).length >= MIN_STATIONS_PER_PAGE);
  // Area pages exist only for Chennai so far.
  const areas = city.slug === "chennai" ? localityPages(stations) : [];
  return { city, items, corridors, otherCities, areas };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load((await params).city);
  if (!data) return {};
  const { city, items } = data;
  const url = `${SITE_URL}/ev-charging-stations/${city.slug}`;
  const title = fitTitle(`EV Charging Stations in ${city.name} | Relux`);
  const description = fitDescription(
    `${items.length} Relux EV charging stations in and around ${city.name}, ${city.state}. CCS2 DC fast chargers with open hours, map and directions.`
  );
  return {
    title,
    description,
    keywords: [`EV charging station ${city.name}`, `EV charging near me ${city.name}`, `DC fast charger ${city.name}`, `EV charging ${city.state}`, `24 hours EV charging ${city.name}`],
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "Relux Electric", images: [OG_IMAGE_URL] },
  };
}

export default async function CityPage({ params }: Props) {
  const data = await load((await params).city);
  if (!data) notFound();
  const { city, items, corridors, otherCities, areas } = data;
  const url = `${SITE_URL}/ev-charging-stations/${city.slug}`;
  const stations = items.map((i) => i.station);
  const kw = maxKw(stations);
  const open24 = stations.filter((s) => !s.operating_hours || /24/.test(s.operating_hours)).length;
  const inCity = items.filter((i) => i.distanceKm <= 15).length;

  const faqs = [
    {
      q: `Where can I find an EV charging station near me in ${city.name}?`,
      a: `Relux Electric has ${items.length} EV charging stations within ${CITY_RADIUS_KM} km of ${city.name}: ${stations.map((s) => s.name).join(", ")}. Each station page has directions, charger details and the tariff.`,
    },
    {
      q: `Are EV charging stations in ${city.name} open 24 hours?`,
      a: `${open24} of the ${items.length} Relux stations around ${city.name} are listed as open 24 x 7; the others show their hours on the station page.`,
    },
    {
      q: `What chargers do Relux stations in ${city.name} have?`,
      a: `Mostly CCS2 DC fast chargers${kw ? ` of up to ${kw} kW` : ""}, compatible with Indian four-wheelers; each station page lists its exact charger type and power. DC fast charging takes most cars to 80% in about 20–60 minutes.`,
    },
    {
      q: `How much does EV charging cost in ${city.name}?`,
      a: "Charging is billed per unit (kWh) and the price is shown in the Relux Electric app before you start; each station page lists its indicative tariff.",
    },
    {
      q: `Can I open an EV charging station in ${city.name}?`,
      a: "Yes — host a Relux charger on your land with zero investment and earn a revenue share, or own one through the franchise (60 kW from ₹10 lakh, 120 kW from ₹20 lakh, 240 kW Super Hub ₹1 crore).",
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: `EV charging stations in ${city.name}`,
        publisher: { "@id": ORG_ID },
        about: { "@type": "Place", name: `${city.name}, ${city.state}`, geo: { "@type": "GeoCoordinates", latitude: city.center[0], longitude: city.center[1] } },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: items.length,
          itemListElement: stations.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${SITE_URL}${stationPath(s)}` })),
        },
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "EV charging stations", url: `${SITE_URL}/ev-charging-stations` },
        { name: city.name, url },
      ]),
      faqJsonLd(`${url}#faq`, faqs),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow={`EV charging · ${city.state}`}
        title="EV Charging Stations in"
        highlight={city.name}
        intro={`${items.length} Relux EV charging stations in and around ${city.name} — ${city.nearby}. Find the nearest charger, check hours and get directions.`}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "EV charging stations", href: "/ev-charging-stations" },
          { name: city.name, href: `/ev-charging-stations/${city.slug}` },
        ]}
        cta={{ label: "Open the live map", href: "/locations" }}
      />

      <Band title={`${city.name} charging network`}>
        <StatRow
          stats={[
            { value: String(items.length), label: `Stations within ${CITY_RADIUS_KM} km` },
            { value: String(inCity), label: "Within 15 km of the centre" },
            { value: kw ? `${kw} kW` : "DC", label: "Fastest charger" },
            { value: String(open24), label: "Open 24 x 7" },
          ]}
        />
      </Band>

      <Band tone="dark" title={`Relux stations near ${city.name}`} lead="Nearest first, by straight-line distance from the city centre.">
        <StationGrid items={items.map((i) => ({ station: i.station, note: `${Math.round(i.distanceKm)} km` }))} />
      </Band>

      {areas.length > 0 && (
        <Band title={`EV charging by area in ${city.name}`}>
          <LinkList
            links={areas.map((a) => ({
              href: `/ev-charging-near/${a.locality.slug}`,
              label: `Near ${a.locality.name}`,
              text: `${a.items.length} stations${a.alsoCovers.length ? ` · also ${a.alsoCovers.map((l) => l.name).join(", ")}` : ""}`,
            }))}
          />
        </Band>
      )}

      {city.projects && (
        <Band title={city.projects.title} lead={city.projects.text}>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {city.projects.sites.map((site) => (
              <li key={site} className="bg-[#d2f8db] rounded-2xl p-4 font-bold text-black">{site}</li>
            ))}
          </ul>
        </Band>
      )}

      {corridors.length > 0 && (
        <Band title={`Driving out of ${city.name}?`} lead="Fast chargers along the highways that start here.">
          <LinkList links={corridors.map((c) => ({ href: `/highway-ev-charging/${c.slug}`, label: c.name, text: c.route }))} />
        </Band>
      )}

      <Band tone="dark" title="Frequently asked questions">
        <Faq faqs={faqs} tone="dark" />
      </Band>

      <Band title="EV charging in other cities">
        <LinkList links={otherCities.map((c) => ({ href: `/ev-charging-stations/${c.slug}`, label: `EV charging in ${c.name}` }))} />
      </Band>

      <CtaBand
        title={`Have space in ${city.name}?`}
        text="Malls, hotels, apartments and offices can host a Relux DC fast charger with zero investment."
        primary={{ label: "Host a charger", href: "/business/zero-investment" }}
        secondary={{ label: "Franchise from ₹10 lakh", href: "/business/franchise" }}
      />
    </main>
  );
}
