import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, faqJsonLd, fitTitle, fitDescription } from "@/app/ui/seo";
import { CORRIDORS, MIN_STATIONS_PER_PAGE, loadGeoStations, maxKw, stationPath, stationsOnCorridor } from "@/app/ui/geo";
import { highwayOf } from "@/app/ui/pageIndex";
import { Band, CtaBand, Faq, JsonLd, LandingHero, LinkList, StatRow, StationGrid } from "@/app/ui/landing";

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = { params: Promise<{ corridor: string }> };

export async function generateStaticParams() {
  const stations = await loadGeoStations();
  return CORRIDORS.filter((c) => stationsOnCorridor(stations, c).length >= MIN_STATIONS_PER_PAGE).map((c) => ({ corridor: c.slug }));
}

async function load(slug: string) {
  const corridor = CORRIDORS.find((c) => c.slug === slug);
  if (!corridor) return null;
  const stations = await loadGeoStations();
  return { corridor, items: stationsOnCorridor(stations, corridor) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load((await params).corridor);
  if (!data) return {};
  const { corridor, items } = data;
  const url = `${SITE_URL}/highway-ev-charging/${corridor.slug}`;
  const title = fitTitle(`EV Charging on ${corridor.name} | Relux`);
  const description = fitDescription(
    `${items.length} Relux DC fast EV charging stations on the ${corridor.name} (${corridor.highway}). 24x7 CCS2 chargers, directions and road-trip tips.`
  );
  return {
    title,
    description,
    keywords: [`EV charging ${corridor.name}`, `highway EV charging ${corridor.highway}`, `EV charging station near toll plaza ${corridor.towns[1]}`, ...corridor.towns.map((t) => `EV charging ${t}`)],
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "Relux Electric", images: [OG_IMAGE_URL] },
  };
}

export default async function CorridorPage({ params }: Props) {
  const data = await load((await params).corridor);
  if (!data) notFound();
  const { corridor, items } = data;
  const url = `${SITE_URL}/highway-ev-charging/${corridor.slug}`;
  const stations = items.map((i) => i.station);
  const kw = maxKw(stations);
  const tollCount = stations.filter((s) => /toll/i.test(`${s.name} ${s.address}`)).length;
  const others = CORRIDORS.filter((c) => c.slug !== corridor.slug);

  const faqs = [
    {
      q: `Where can I charge my EV on the ${corridor.name}?`,
      a: `Relux Electric has ${items.length} DC fast-charging stations along the ${corridor.name} (${corridor.highway}): ${stations.map((s) => `${s.name} (${s.city})`).join(", ")}. Each station page has directions, charger type and power.`,
    },
    {
      q: `Are the highway charging stations open 24 hours?`,
      a: `${stations.filter((s) => !s.operating_hours || /24/.test(s.operating_hours)).length} of the ${items.length} Relux stations on this corridor are listed as open 24 x 7. Check the station page or the Relux Electric app for live availability before you travel.`,
    },
    {
      q: "Which connector and charging speed do these stations have?",
      a: `They use CCS2 DC fast chargers${kw ? ` of up to ${kw} kW` : ""}. DC fast charging typically takes a car to 80% in about 20–60 minutes, depending on the vehicle and charger power.`,
    },
    {
      q: "Can I plan my highway trip with the Relux app?",
      a: "Yes. Enter your start and destination in the Relux Electric app's route search to see every Relux station along the way, then pay by UPI, card, net banking or wallet.",
    },
    {
      q: `I own a hotel or restaurant on the ${corridor.name}. Can I host a charger?`,
      a: "Yes. Under Relux's Zero Investment programme you provide the space; Relux funds, installs, owns and maintains the DC fast charger, and you earn a revenue share from every charging session.",
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: `EV charging stations on the ${corridor.name}`,
        description: `Relux Electric DC fast EV charging stations along the ${corridor.name} (${corridor.highway}).`,
        publisher: { "@id": ORG_ID },
        about: { "@type": "Thing", name: `${corridor.name} EV charging` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: items.length,
          itemListElement: stations.map((s, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: s.name,
            url: `${SITE_URL}${stationPath(s)}`,
          })),
        },
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Highway EV charging", url: `${SITE_URL}/highway-ev-charging` },
        { name: corridor.name, url },
      ]),
      faqJsonLd(`${url}#faq`, faqs),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow={`Highway EV charging · ${corridor.highway}`}
        title={`EV Charging Stations on the`}
        highlight={corridor.name}
        intro="Plan your electric road trip with 24x7 CCS2 fast charging."
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Highway EV charging", href: "/highway-ev-charging" },
          { name: corridor.name, href: `/highway-ev-charging/${corridor.slug}` },
        ]}
        cta={{ label: "Open the station map", href: "/locations" }}
      />

      <Band title={`${corridor.name} at a glance`} lead={`Route: ${corridor.route}.`}>
        <StatRow
          stats={[
            { value: String(items.length), label: "Relux stations on this route" },
            { value: tollCount ? String(tollCount) : "—", label: "At toll plazas" },
            { value: kw ? `${kw} kW` : "DC", label: "Fastest charger" },
            { value: "CCS2", label: "Connector" },
          ]}
        />
      </Band>

      <Band tone="dark" title="Charging stations along the route" lead="Listed in driving order from the start of the corridor. Tap a station for directions, live status and tariff.">
        <StationGrid items={items.map((i) => ({ station: i.station, note: highwayOf(i.station.name, i.station.address) ?? undefined }))} />
      </Band>

      <Band title="Road-trip charging tips">
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-zinc-800 font-medium">
          <li className="bg-[#d2f8db] rounded-3xl p-6">Use the Relux Electric app&apos;s route search to see every station between {corridor.towns[0]} and {corridor.towns[corridor.towns.length - 1]}.</li>
          <li className="bg-[#d2f8db] rounded-3xl p-6">DC fast charging is best for highway trips — most cars reach 80% in about 20–60 minutes.</li>
          <li className="bg-[#d2f8db] rounded-3xl p-6">Charge to around 80% and move on; the last 20% charges more slowly.</li>
          <li className="bg-[#d2f8db] rounded-3xl p-6">Pay with UPI, card, net banking or wallet in the app. If a charger is down, use &quot;Report an Issue&quot; or call +91-9884866993.</li>
        </ul>
      </Band>

      <Band tone="dark" title="Frequently asked questions">
        <Faq faqs={faqs} tone="dark" />
      </Band>

      <Band title="More highway charging corridors">
        <LinkList links={others.map((c) => ({ href: `/highway-ev-charging/${c.slug}`, label: c.name, text: c.route }))} />
      </Band>

      <CtaBand
        title={`Own land on the ${corridor.name}?`}
        text="Host a Relux DC fast charger with zero investment, or own one through our franchise from ₹10 lakh."
        primary={{ label: "Zero investment hosting", href: "/business/zero-investment" }}
        secondary={{ label: "Franchise models", href: "/business/franchise" }}
      />
    </main>
  );
}
