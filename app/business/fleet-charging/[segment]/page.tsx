import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { RELUX_TARIFF_PER_KWH } from "@/app/ui/evModels";
import { Band, Cards, CtaBand, Faq, JsonLd, LandingHero, LinkList, Table } from "@/app/ui/landing";

export const dynamic = "force-static";
export const dynamicParams = false;

type Segment = {
  slug: string;
  name: string;
  title: string;
  description: string;
  keywords: string[];
  intro: string;
  image: string;
  cards: { title: string; text: string }[];
  table: { head: string[]; rows: string[][]; lead?: string };
  faqs: { q: string; a: string }[];
  sources?: { label: string; href: string }[];
};

const SEGMENTS: Segment[] = [
  {
    slug: "electric-bus",
    name: "Electric bus depot charging",
    title: "Electric Bus Depot Charging (240 kW+) | Relux",
    description: "Depot charging for electric buses: 240 kW+ CCS2 chargers, scheduled overnight charging and fleet software for STUs, GCC and intercity e-bus operators.",
    keywords: ["electric bus charging station", "e-bus depot charging", "bus depot charger 240 kW", "MTC electric bus charging", "PM e-Bus Sewa charging"],
    intro: "Charging infrastructure for e-bus depots and intercity routes — high-power chargers built for continuous, high-frequency bus charging and overnight schedules.",
    image: "/franchise/Super Hub.webp",
    cards: [
      { title: "240 kW+ depot chargers", text: "High-power stations rated 240 kW and above, built to withstand continuous, high-frequency bus charging across daily transit routes." },
      { title: "Scheduled overnight charging", text: "Fleet software automates overnight schedules so every bus is ready for deployment each morning, with central visibility across depots." },
      { title: "Intercity & opportunity charging", text: "The same high-capacity infrastructure supports intercity e-buses at terminals and highway hubs." },
    ],
    table: {
      lead: "Context for Tamil Nadu operators, from public reports.",
      head: ["Fact", "Detail"],
      rows: [
        ["Chennai MTC e-buses", "130 AC e-buses flagged off on 25 Aug 2026 (Alandur and Central depots) — the first batch of a 750-bus phase 2, after 625 e-buses in phase 1"],
        ["Depot charging rule", "Ministry of Power 2024 guidelines call for at least 240 kW of charging capacity at e-bus depots"],
        ["PM e-Bus Sewa", "Central scheme for 10,000 e-buses in cities on a PPP model"],
      ],
    },
    faqs: [
      { q: "What charger power do electric bus depots need?", a: "Buses have large batteries, so depots use high-power DC chargers — Relux installs stations rated 240 kW and above, in line with the Ministry of Power guidance of at least 240 kW at e-bus depots." },
      { q: "How long does an electric bus take to charge?", a: "Higher-capacity stations (240 kW and above) bring large-vehicle charging under an hour, compared with several hours at lower capacity; overnight depot schedules fill buses for the next day." },
      { q: "Can buses charge at the same stations as cars?", a: "Yes — they use the same type of station, but higher-capacity hubs charge them much faster." },
    ],
    sources: [{ label: "MTC e-bus flag-off, Aug 2026 (DT Next)", href: "https://www.dtnext.in/amp/story/news/tamilnadu/cm-vijay-flags-off-130-new-ac-electric-120-regular-buses-in-chennai" }],
  },
  {
    slug: "cab-fleets",
    name: "Cab & ride-hailing fleet charging",
    title: "EV Charging for Cab & Ride-Hailing Fleets in Chennai | Relux",
    description: "Fast charging for electric cab fleets: 60–120 kW DC hubs for quick turnaround, 30 kW depot chargers overnight and RFID/AutoCharge for drivers.",
    keywords: ["EV charging for cab fleets", "electric taxi charging Chennai", "ride hailing EV charging", "fleet EV charging RFID", "EV cab charging cost per km"],
    intro: "Keep electric cabs earning: fast DC top-ups between trips, overnight depot charging, and driver-friendly RFID or AutoCharge with central fleet reporting.",
    image: "/images/relux-electric-tamilnadu-banner.webp",
    cards: [
      { title: "Fast turnaround on DC", text: "60–120 kW CCS2 chargers add most of a cab's range during a 20–40 minute break between shifts." },
      { title: "Depot charging overnight", text: "30 kW DC chargers at depots and residential compounds top up the fleet while cars are parked." },
      { title: "Driver-friendly sessions", text: "RFID cards and AutoCharge start sessions without phones; multiple users can share an account and fleet managers see every session." },
    ],
    table: {
      lead: `Energy cost per km at Relux's indicative ₹${RELUX_TARIFF_PER_KWH}/kWh.`,
      head: ["Car efficiency", "Cost per km", "Per 200 km shift"],
      rows: [
        ["6 km/kWh", `₹${(RELUX_TARIFF_PER_KWH / 6).toFixed(2)}`, `₹${Math.round((RELUX_TARIFF_PER_KWH / 6) * 200)}`],
        ["7 km/kWh", `₹${(RELUX_TARIFF_PER_KWH / 7).toFixed(2)}`, `₹${Math.round((RELUX_TARIFF_PER_KWH / 7) * 200)}`],
        ["8 km/kWh", `₹${(RELUX_TARIFF_PER_KWH / 8).toFixed(2)}`, `₹${Math.round((RELUX_TARIFF_PER_KWH / 8) * 200)}`],
      ],
    },
    faqs: [
      { q: "How do fleet drivers start charging without the app?", a: "Use an RFID card (tap to start) or AutoCharge, which starts the session automatically when the car is plugged in. Both can be set up on the same vehicle." },
      { q: "Can several drivers use one fleet account?", a: "Yes. Multiple users can log in and start sessions at the same time, and the primary user can log out all devices with OTP." },
      { q: "Which charger power suits cab fleets?", a: "60–120 kW DC for quick top-ups during the day, and 30 kW DC or AC at depots for overnight charging." },
    ],
  },
  {
    slug: "logistics-trucks",
    name: "Logistics, delivery & truck charging",
    title: "EV Charging for Delivery Fleets & E-Trucks | Relux",
    description: "Charging for delivery fleets, mini trucks and e-trucks: 120 kW+ for LCVs, 240 kW+ hubs for heavy trucks, solar canopies and depot scheduling.",
    keywords: ["logistics EV charging", "electric truck charging station", "mini truck EV charging", "delivery fleet charging India", "freight corridor EV charging"],
    intro: "Charging for logistics parks, delivery hubs and freight corridors — sized to your vehicles, shifts and routes, with solar canopies to cut energy costs.",
    image: "/franchise/120 kW.webp",
    cards: [
      { title: "Mini trucks & LCVs", text: "120 kW and above cuts a mini truck's charge from about 45 minutes to under 30 minutes as capacity increases." },
      { title: "Heavy trucks", text: "High-power stations rated 240 kW and above, engineered for electric trucks and freight vehicles at logistics parks and freight corridors." },
      { title: "Solar canopy depots", text: "Solar carports over heavy-vehicle bays offset charging costs, with scheduling software to spread charging across shifts." },
    ],
    table: {
      head: ["Vehicle", "Recommended charger capacity", "Expected charging time"],
      rows: [
        ["Mini trucks / LCVs", "120 kW and above", "About 45 min falls to under 30 min as capacity rises"],
        ["Electric trucks", "240 kW+ hubs", "Under an hour vs several hours at lower capacity"],
        ["Delivery vans & cars", "30 kW depot + 60 kW DC", "Overnight at depot, top-ups during routes"],
      ],
    },
    faqs: [
      { q: "Which station capacity should I choose for a mini truck?", a: "120 kW and above works well — charging time drops from about 45 minutes to under 30 minutes as capacity increases." },
      { q: "Why does my truck take longer to charge than a car?", a: "Bigger vehicles have bigger batteries, so they take longer even at the same charger; higher-capacity stations (240 kW+) narrow the gap." },
      { q: "Can Relux build charging at our logistics park?", a: "Yes — Relux designs depot charging with high-power DC chargers, solar canopies, battery storage and fleet scheduling software, and supports it after installation." },
    ],
  },
];

type Props = { params: Promise<{ segment: string }> };

export function generateStaticParams() {
  return SEGMENTS.map((s) => ({ segment: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { segment } = await params;
  const s = SEGMENTS.find((x) => x.slug === segment);
  if (!s) return {};
  const url = `${SITE_URL}/business/fleet-charging/${s.slug}`;
  return {
    title: s.title,
    description: s.description,
    keywords: s.keywords,
    alternates: { canonical: url },
    openGraph: { title: s.title, description: s.description, url, siteName: "Relux Electric", images: [OG_IMAGE_URL] },
  };
}

export default async function FleetSegmentPage({ params }: Props) {
  const { segment } = await params;
  const s = SEGMENTS.find((x) => x.slug === segment);
  if (!s) notFound();
  const url = `${SITE_URL}/business/fleet-charging/${s.slug}`;

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: s.name,
        serviceType: s.name,
        description: s.description,
        provider: { "@id": ORG_ID },
        areaServed: { "@type": "Country", name: "India" },
        isRelatedTo: { "@id": `${SITE_URL}/business/fleet-charging#service` },
        url,
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Fleet charging", url: `${SITE_URL}/business/fleet-charging` },
        { name: s.name, url },
      ]),
      faqJsonLd(`${url}#faq`, s.faqs),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Fleet charging"
        title={s.name}
        intro={s.intro}
        image={s.image}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Fleet charging", href: "/business/fleet-charging" },
          { name: s.name, href: `/business/fleet-charging/${s.slug}` },
        ]}
        cta={{ label: "Talk to the fleet team", href: "/contact" }}
      />
      <Band title="What Relux builds">
        <Cards items={s.cards} />
      </Band>
      <Band tone="dark" title="Key numbers" lead={s.table.lead}>
        <div className="bg-white rounded-3xl p-2">
          <Table head={s.table.head} rows={s.table.rows} />
        </div>
        {s.sources && (
          <ul className="mt-4 space-y-1 text-xs">
            {s.sources.map((src) => (
              <li key={src.href}>
                <a href={src.href} target="_blank" rel="noopener noreferrer" className="text-[#00b14f] hover:underline">{src.label}</a>
              </li>
            ))}
          </ul>
        )}
      </Band>
      <Band title="Frequently asked questions">
        <Faq faqs={s.faqs} />
      </Band>
      <Band tone="dark" title="Other fleet solutions">
        <div className="bg-white rounded-3xl p-6">
          <LinkList
            links={[
              ...SEGMENTS.filter((x) => x.slug !== s.slug).map((x) => ({ href: `/business/fleet-charging/${x.slug}`, label: x.name })),
              { href: "/business/fleet-charging", label: "All fleet charging" },
              { href: "/solar-ev-charging-station", label: "Solar + BESS for depots" },
            ]}
          />
        </div>
      </Band>
      <CtaBand title="Electrifying your fleet?" text="Share your vehicles, routes and depots — Relux will size the charging." primary={{ label: "Contact Relux", href: "/contact" }} secondary={{ label: "Call +91-9884866993", href: "tel:+919884866993" }} />
    </main>
  );
}
