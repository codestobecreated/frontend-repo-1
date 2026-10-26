import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, faqJsonLd, fitTitle, fitDescription } from "@/app/ui/seo";
import { CORRIDORS, ROUTES, loadGeoStations, stationsOnCorridor } from "@/app/ui/geo";
import { EV_MODELS, estimateDcMinutes } from "@/app/ui/evModels";
import { highwayOf } from "@/app/ui/pageIndex";
import { Band, CtaBand, Faq, JsonLd, LandingHero, LinkList, StationGrid, Table } from "@/app/ui/landing";

export const dynamic = "force-static";
export const dynamicParams = false;


// Popular cars for the stop plan (top sellers first); largest pack of each.
const PLAN_CARS = ["mg-windsor-ev", "mahindra-xev-9s", "tata-nexon-ev", "tata-punch-ev", "mahindra-xev-9e", "hyundai-creta-electric"];

// Conservative planning: highway range ≈ 70% of certified range; leave with 100%, arrive above 10%,
// recharge 10→80% at each stop.
function stopPlan(distanceKm: number, certifiedKm: number) {
  const highway = certifiedKm * 0.7;
  const firstLeg = highway * 0.9;
  const leg = highway * 0.7;
  const stops = distanceKm <= firstLeg ? 0 : Math.ceil((distanceKm - firstLeg) / leg);
  return { stops, highway: Math.round(highway) };
}

type Props = { params: Promise<{ route: string }> };

export function generateStaticParams() {
  return ROUTES.map((r) => ({ route: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { route } = await params;
  const r = ROUTES.find((x) => x.slug === route);
  if (!r) return {};
  const url = `${SITE_URL}/route/${r.slug}`;
  const title = fitTitle(`${r.from} to ${r.to} by EV: Charging Stops | Relux`);
  const description = fitDescription(`${r.from} to ${r.to} by electric car (about ${r.km} km via ${r.via}): Relux fast-charging stops, how many you need and charging time.`);
  return {
    title,
    description,
    keywords: [`${r.from} to ${r.to} EV`, `${r.from} to ${r.to} electric car trip`, `EV charging stations ${r.from} ${r.to} highway`, `${r.from} ${r.to} EV road trip`],
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "Relux Electric", images: [OG_IMAGE_URL] },
  };
}

export default async function RoutePage({ params }: Props) {
  const { route } = await params;
  const r = ROUTES.find((x) => x.slug === route);
  const corridor = CORRIDORS.find((c) => c.slug === r?.corridor);
  if (!r || !corridor) notFound();
  const url = `${SITE_URL}/route/${r.slug}`;
  const stations = stationsOnCorridor(await loadGeoStations(), corridor);
  const cars = PLAN_CARS.map((s) => EV_MODELS.find((m) => m.slug === s)).filter((m): m is (typeof EV_MODELS)[number] => Boolean(m));

  const plans = cars.map((m) => {
    const v = m.variants[m.variants.length - 1];
    const plan = stopPlan(r.km, v.rangeKm);
    const min60 = estimateDcMinutes(v, 60);
    const min120 = estimateDcMinutes(v, 120);
    return { m, v, ...plan, min60, min120 };
  });

  const faqs = [
    {
      q: `Can I drive an electric car from ${r.from} to ${r.to}?`,
      a: `Yes. The trip is about ${r.km} km via ${r.via}, and Relux has ${stations.length} fast-charging stations along the corridor${stations.length ? `, including ${stations.slice(0, 3).map((s) => s.station.name).join(", ")}` : ""}.`,
    },
    {
      q: `How many charging stops do I need from ${r.from} to ${r.to}?`,
      a: `${plans
        .map((p) => `${p.m.model} (${p.v.name}): ${p.stops === 0 ? "no stop needed" : `${p.stops} stop${p.stops > 1 ? "s" : ""}`}`)
        .join("; ")} — assuming you leave fully charged, highway range of about 70% of the certified figure and arrival above 10%.`,
    },
    {
      q: "How long is each charging stop?",
      a: "On a 60 kW DC charger most cars take roughly 30–50 minutes for 10–80%; cars that accept 120 kW or more are faster on Relux 120 kW chargers. Charging only to 80% keeps stops short.",
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${r.from} to ${r.to} by electric car`,
        publisher: { "@id": ORG_ID },
        about: { "@type": "Trip", name: `${r.from} to ${r.to} EV road trip`, itinerary: stations.map((s, i) => ({ "@type": "Place", name: s.station.name, position: i + 1 })) },
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Highway EV charging", url: `${SITE_URL}/highway-ev-charging` },
        { name: `${r.from} to ${r.to}`, url },
      ]),
      faqJsonLd(`${url}#faq`, faqs),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow={`EV road trip · about ${r.km} km`}
        title={`${r.from} to ${r.to}`}
        highlight="by electric car"
        intro={`Your trip via ${r.via}: Relux fast-charging stops on the way, how many stops your EV needs and how long each one takes.`}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Highway EV charging", href: "/highway-ev-charging" },
          { name: `${r.from} to ${r.to}`, href: `/route/${r.slug}` },
        ]}
        cta={{ label: `All ${corridor.name} stations`, href: `/highway-ev-charging/${corridor.slug}` }}
      />

      <Band title="How many stops will your car need?" lead="Assumes you start at 100%, highway range of about 70% of the certified range, arrival above 10%, and 10→80% at each stop. Real range depends on speed, AC use and load.">
        <Table
          head={["Car", "Certified range", "Est. highway range", "Charging stops", "10–80% on 60 kW", "10–80% on 120 kW"]}
          rows={plans.map((p) => [
            <a key={p.m.slug} href={`/charge/${p.m.slug}`} className="text-[#00964a] hover:underline">{`${p.m.brand} ${p.m.model} ${p.v.name}`}</a>,
            `${p.v.rangeKm} km (${p.v.rangeCycle})`,
            `~${p.highway} km`,
            p.stops === 0 ? "None" : String(p.stops),
            p.min60 ? `~${p.min60} min` : "see car page",
            p.min120 ? `~${p.min120} min` : "see car page",
          ])}
        />
      </Band>

      <Band tone="dark" title={`Relux charging stops: ${r.from} → ${r.to}`} lead="In driving order along the corridor. Check live status in the Relux app before you leave.">
        <StationGrid items={stations.map((s) => ({ station: s.station, note: highwayOf(s.station.name, s.station.address) ?? undefined }))} />
      </Band>

      <Band title="Frequently asked questions">
        <Faq faqs={faqs} />
      </Band>

      <Band title="Plan more trips">
        <LinkList
          links={[
            ...ROUTES.filter((x) => x.slug !== r.slug).map((x) => ({ href: `/route/${x.slug}`, label: `${x.from} to ${x.to}`, text: `about ${x.km} km` })),
            { href: "/tools/charging-time-calculator", label: "Charging time calculator" },
          ]}
        />
      </Band>

      <CtaBand title="Plan with the Relux app" text="Route search shows every Relux station between your start and destination." primary={{ label: "Get the app", href: "/app" }} secondary={{ label: "Station map", href: "/locations" }} />
    </main>
  );
}
