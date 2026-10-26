import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { CORRIDORS, MIN_STATIONS_PER_PAGE, loadGeoStations, stationsOnCorridor } from "@/app/ui/geo";
import { highwayOf } from "@/app/ui/pageIndex";
import { Band, CtaBand, Faq, JsonLd, LandingHero, LinkList, StatRow, StationGrid } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/highway-ev-charging`;
const TITLE = "Highway EV Charging Stations in Tamil Nadu | Relux";
const DESCRIPTION =
  "Relux DC fast EV charging at highway toll plazas and hotels on Chennai–Trichy, Chennai–Bengaluru (NH 48), NH 44 and ECR. 24x7 CCS2 chargers.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["highway EV charging station", "EV charging near toll plaza", "EV charging on highway Tamil Nadu", "EV road trip charging", "NH 44 EV charging", "Chennai Trichy highway EV charging", "ECR EV charging"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};

export default async function HighwayHubPage() {
  const stations = await loadGeoStations();
  const corridors = CORRIDORS.map((c) => ({ corridor: c, items: stationsOnCorridor(stations, c) })).filter(
    (c) => c.items.length >= MIN_STATIONS_PER_PAGE
  );
  const highway = stations.filter((s) => highwayOf(s.name, s.address));
  const toll = highway.filter((s) => /toll/i.test(`${s.name} ${s.address}`));

  const faqs = [
    {
      q: "Where are Relux EV charging stations on highways?",
      a: `Relux has ${highway.length} stations at highway toll plazas, national/state highways and bypasses, including ${toll
        .slice(0, 6)
        .map((s) => s.name)
        .join(", ")}. Corridor pages list them in driving order.`,
    },
    {
      q: "Are highway EV charging stations open 24 hours?",
      a: "Relux highway stations are listed as open 24 x 7. Check live availability on the station page or in the Relux Electric app before you set off.",
    },
    {
      q: "How long does a highway fast-charge stop take?",
      a: "On a DC fast charger most cars reach 80% in about 20–60 minutes, depending on the car and the charger's power; each station page lists its charger power.",
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${URL}#webpage`,
        url: URL,
        name: "Highway EV charging stations",
        description: DESCRIPTION,
        publisher: { "@id": ORG_ID },
        hasPart: corridors.map(({ corridor }) => ({ "@type": "WebPage", name: corridor.name, url: `${URL}/${corridor.slug}` })),
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Highway EV charging", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, faqs),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Highway EV charging"
        title="Fast EV charging on"
        highlight="South India's highways"
        intro="Drive electric between Chennai, Bengaluru, Salem, Trichy and Puducherry."
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Highway EV charging", href: "/highway-ev-charging" },
        ]}
        cta={{ label: "Open the station map", href: "/locations" }}
      />

      <Band title="Highway network at a glance">
        <StatRow
          stats={[
            { value: String(highway.length), label: "Highway & bypass stations" },
            { value: String(toll.length), label: "At toll plazas" },
            { value: String(corridors.length), label: "Corridors covered" },
            { value: "24x7", label: "Open hours" },
          ]}
        />
      </Band>

      <Band tone="dark" title="Choose your corridor">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {corridors.map(({ corridor, items }) => (
            <Link key={corridor.slug} href={`/highway-ev-charging/${corridor.slug}`} className="block bg-[#1a1c23] border border-white/10 hover:border-[#00b14f]/50 rounded-3xl p-6 transition-colors">
              <p className="text-[#00b14f] text-xs font-black uppercase tracking-widest">{corridor.highway}</p>
              <h3 className="text-xl font-black text-white mt-2">{corridor.name}</h3>
              <p className="text-white/60 text-sm mt-2">{corridor.route}</p>
              <p className="text-white font-bold text-sm mt-4">{items.length} Relux stations →</p>
            </Link>
          ))}
        </div>
      </Band>

      <Band title="All highway & toll-plaza stations">
        <div className="bg-black rounded-[2rem] p-4 md:p-6">
          <StationGrid items={highway.map((s) => ({ station: s, note: highwayOf(s.name, s.address) ?? undefined }))} />
        </div>
      </Band>

      <Band tone="dark" title="Frequently asked questions">
        <Faq faqs={faqs} tone="dark" />
      </Band>

      <Band title="Related">
        <LinkList
          links={[
            { href: "/route/chennai-to-bengaluru-ev", label: "Chennai to Bengaluru by EV", text: "Stops and trip plan by car" },
            { href: "/route/chennai-to-trichy-ev", label: "Chennai to Trichy by EV", text: "Stops and trip plan by car" },
            { href: "/route/chennai-to-puducherry-ev", label: "Chennai to Puducherry by EV", text: "ECR charging stops" },
            { href: "/route/bengaluru-to-salem-ev", label: "Bengaluru to Salem by EV", text: "NH 44 charging stops" },
            { href: "/ev-charging-stations", label: "EV charging by city", text: "Chennai, Salem, Coimbatore, Puducherry and more" },
            { href: "/business/zero-investment", label: "Host a highway charger", text: "Zero investment for hotels and restaurants" },
            { href: "/business/franchise", label: "Highway franchise", text: "60 kW from ₹10 lakh, 120 kW from ₹20 lakh" },
          ]}
        />
      </Band>

      <CtaBand
        title="Run a highway hotel, restaurant or fuel stop?"
        text="Add a DC fast charger with zero investment and earn from every EV that stops."
        primary={{ label: "Zero investment hosting", href: "/business/zero-investment" }}
        secondary={{ label: "Call +91-9884866993", href: "tel:+919884866993" }}
      />
    </main>
  );
}
