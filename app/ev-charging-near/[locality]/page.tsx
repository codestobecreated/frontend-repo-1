import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, faqJsonLd, fitTitle, fitDescription } from "@/app/ui/seo";
import { LOCALITY_RADIUS_KM, loadGeoStations, localityPages, maxKw, stationPath } from "@/app/ui/geo";
import { Band, CtaBand, Faq, JsonLd, LandingHero, LinkList, StationGrid } from "@/app/ui/landing";

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = { params: Promise<{ locality: string }> };

async function load(slug: string) {
  const pages = localityPages(await loadGeoStations());
  return { page: pages.find((p) => p.locality.slug === slug), pages };
}

export async function generateStaticParams() {
  return localityPages(await loadGeoStations()).map((p) => ({ locality: p.locality.slug }));
}

const areaList = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}` : names[0]);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await load((await params).locality);
  if (!page) return {};
  const names = [page.locality.name, ...page.alsoCovers.map((l) => l.name)];
  const url = `${SITE_URL}/ev-charging-near/${page.locality.slug}`;
  const title = fitTitle(`EV Charging Near ${page.locality.name}, Chennai | Relux`);
  const description = fitDescription(
    `${page.items.length} Relux EV charging stations within ${LOCALITY_RADIUS_KM} km of ${areaList(names)}, Chennai. Charger type, open hours and directions.`
  );
  return {
    title,
    description,
    keywords: names.flatMap((n) => [`EV charging near ${n}`, `EV charging station ${n} Chennai`]),
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "Relux Electric", images: [OG_IMAGE_URL] },
  };
}

export default async function LocalityPage({ params }: Props) {
  const { page, pages } = await load((await params).locality);
  if (!page) notFound();
  const names = [page.locality.name, ...page.alsoCovers.map((l) => l.name)];
  const url = `${SITE_URL}/ev-charging-near/${page.locality.slug}`;
  const stations = page.items.map((x) => x.station);
  const kw = maxKw(stations);
  const nearest = page.items[0];

  const faqs = [
    {
      q: `Where is the nearest EV charging station to ${page.locality.name}?`,
      a: `${nearest.station.name} is about ${nearest.distanceKm.toFixed(1)} km from ${page.locality.name} (straight-line distance). In total there are ${page.items.length} Relux stations within ${LOCALITY_RADIUS_KM} km.`,
    },
    {
      q: `Which areas does this list cover?`,
      a: `Stations within ${LOCALITY_RADIUS_KM} km of ${areaList(names)}.`,
    },
    {
      q: `What chargers are available near ${page.locality.name}?`,
      a: `${stations.map((s) => `${s.name}: ${[s.charger_count ? `${s.charger_count} × ${s.charger_connector}` : s.charger_connector, s.charger_power].filter(Boolean).join(", ")}`).join("; ")}.${kw ? ` The fastest is ${kw} kW.` : ""}`,
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: `EV charging stations near ${areaList(names)}, Chennai`,
        publisher: { "@id": ORG_ID },
        about: { "@type": "Place", name: `${page.locality.name}, Chennai`, geo: { "@type": "GeoCoordinates", latitude: page.locality.center[0], longitude: page.locality.center[1] } },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: page.items.length,
          itemListElement: stations.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${SITE_URL}${stationPath(s)}` })),
        },
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "EV charging in Chennai", url: `${SITE_URL}/ev-charging-stations/chennai` },
        { name: `Near ${page.locality.name}`, url },
      ]),
      faqJsonLd(`${url}#faq`, faqs),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="EV charging · Chennai"
        title="EV charging stations near"
        highlight={page.locality.name}
        intro={`${page.items.length} Relux charging stations within ${LOCALITY_RADIUS_KM} km${page.alsoCovers.length ? ` — also covering ${areaList(page.alsoCovers.map((l) => l.name))}` : ""}. Nearest first, with charger type, hours and directions.`}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "EV charging in Chennai", href: "/ev-charging-stations/chennai" },
          { name: `Near ${page.locality.name}`, href: `/ev-charging-near/${page.locality.slug}` },
        ]}
        cta={{ label: "Open the live map", href: "/locations" }}
      />

      <Band tone="dark" title={`Stations near ${page.locality.name}`} lead="Straight-line distance from the centre of the area; check the station page for directions and live status.">
        <StationGrid items={page.items.map((x) => ({ station: x.station, note: `${x.distanceKm.toFixed(1)} km` }))} />
      </Band>

      <Band title="Frequently asked questions">
        <Faq faqs={faqs} />
      </Band>

      <Band tone="dark" title="More of Chennai">
        <div className="bg-white rounded-3xl p-6">
          <LinkList
            links={[
              { href: "/ev-charging-stations/chennai", label: "All Chennai stations" },
              ...pages.filter((p) => p.locality.slug !== page.locality.slug).map((p) => ({ href: `/ev-charging-near/${p.locality.slug}`, label: `EV charging near ${p.locality.name}` })),
              { href: "/highway-ev-charging", label: "Highway charging out of Chennai" },
            ]}
          />
        </div>
      </Band>

      <CtaBand title={`Own a site near ${page.locality.name}?`} text="Host a Relux charger with zero investment." primary={{ label: "Host a charger", href: "/host" }} secondary={{ label: "Zero investment", href: "/business/zero-investment" }} />
    </main>
  );
}
