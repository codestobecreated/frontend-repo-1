import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd } from "@/app/ui/seo";
import { CITIES, CORRIDORS, MIN_STATIONS_PER_PAGE, loadGeoStations, stationPath, stationsNearCity, stationsOnCorridor } from "@/app/ui/geo";
import { stationsByState } from "@/app/ui/llms";
import { Band, Cards, CtaBand, Faq, JsonLd, LandingHero, LinkList, StatRow, StationGrid, Table } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/ev-charging-tamil-nadu`;
const UPDATED = "2026-11-30";
const TITLE = "Relux Electric in Tamil Nadu: EV Charging Network | Relux";
const DESCRIPTION =
  "Relux Electric's EV charging work in Tamil Nadu: TNGECL 500-station rollout, 9 Greater Chennai Corporation public sites, highway toll-plaza chargers and stations by city.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["EV charging Tamil Nadu", "EV charging stations in Tamil Nadu", "Relux Electric Tamil Nadu", "TNGECL EV charging stations", "Greater Chennai Corporation EV charging", "highway EV charging Tamil Nadu", "EV charging company Chennai"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric", images: [OG_IMAGE_URL] },
};

const MILESTONES = [
  { year: "2009", text: "Relux begins operations in Chennai, Tamil Nadu." },
  { year: "2012", text: "Enters EV charging, before public charging was mainstream in India." },
  { year: "2022", text: "Relux Electric Private Limited incorporated in Tamil Nadu (CIN U34202TN2022PTC150346)." },
  { year: "2024", text: "Signs a ₹330 crore MoU with the Tamil Nadu Government at the Global Investors Meet (January 2024) for 150 fast-charging stations and 5 ultra-fast 500 kW hubs over five years." },
  { year: "2025", text: "Partners with Tamil Nadu Green Energy Corporation Limited (TNGECL) for 500 EV charging stations statewide (October 2025); nine public sites announced with Greater Chennai Corporation (November 2025)." },
  { year: "2026", text: "1,000+ installations across 13+ states, with highway fast chargers of 30–180 kW on the Chennai–Bengaluru, Chennai–Coimbatore and Chennai–Trichy corridors." },
];

const SOURCES = [
  { label: "Relux Electric signs ₹330 crore MoU with Tamil Nadu Government (ANI, 9 Jan 2024)", href: "https://www.aninews.in/news/business/business/relux-electric-signs-rs-330-cr-mou-with-tamil-nadu-government20240109182103/" },
  { label: "Relux Electric, TNGECL to deploy 500 EV charging stations across TN (DT Next, Oct 2025)", href: "https://www.dtnext.in/news/tamilnadu/relux-electric-tngecl-to-deploy-500-ev-charging-stations-across-tn-847600" },
  { label: "Tamil Nadu partners with Relux Electric for 500 EV charging stations (Autocar Professional, Oct 2025)", href: "https://www.autocarpro.in/news/tamil-nadu-partners-with-relux-electric-for-500-ev-charging-stations-128895" },
  { label: "Relux Electric, Tamil Nadu Green Energy Corporation to set up EV charging stations (Outlook Business, Oct 2025)", href: "https://www.outlookbusiness.com/planet/industry/relux-electric-tamil-nadu-green-energy-corporation-to-set-up-ev-charging-stations" },
  { label: "9 locations selected in Chennai to set up EV charging stations (DT Next, Nov 2025)", href: "https://www.dtnext.in/news/tamilnadu/9-locations-selected-in-chennai-to-set-up-ev-charging-stations-836689" },
  { label: "Relux Electric, GCC to launch nine new charging stations (EMobility+, 14 Nov 2025)", href: "https://emobilityplus.com/2025/11/14/chennai-accelerates-ev-push-relux-electric-gcc-to-launch-nine-new-charging-stations/" },
  { label: "Relux Electric, GCC to install 9 EV charging stations across Chennai (Energetica India, Nov 2025)", href: "https://www.energetica-india.net/news/relux-electric-gcc-to-install-9-ev-charging-stations-across-chennai" },
  { label: "Relux Electric's roadmap to becoming a top-3 CPO — highway corridors and charger range (EVreporter)", href: "https://evreporter.com/relux-electrics-approach-to-ev-charging-infrastructure-deployment-and-expansion-in-india/" },
];

const FAQS = [
  { q: "Where are Relux EV charging stations in Tamil Nadu?", a: "Relux runs stations in and around Chennai, Coimbatore, Salem, Madurai and Trichy, and along the Chennai–Trichy, Chennai–Bengaluru (NH 48), NH 44, Salem–Ulundurpet (NH 79) and ECR highways. The live map on the Locations page lists every station with directions." },
  { q: "What is the TNGECL EV charging rollout?", a: "In October 2025 Relux Electric partnered with Tamil Nadu Green Energy Corporation Limited (TNGECL), a state-owned company set up in 2024, to establish 500 EV charging stations across Tamil Nadu. The two are running a feasibility study to identify suitable government-owned land, with municipal bodies, bus depots and other public locations also in scope. The nine Greater Chennai Corporation sites are the first phase." },
  { q: "What did Relux Electric sign at the Tamil Nadu Global Investors Meet 2024?", a: "At the Global Investors Meet in January 2024, Relux Electric signed a ₹330 crore MoU with the Tamil Nadu Government to invest in ultra-fast charging hubs over five years — 150 fast-charging stations and 5 ultra-fast charging hubs of 500 kW each." },
  { q: "Who installed the public EV chargers at Marina Beach and Besant Nagar?", a: "Relux Electric, with Greater Chennai Corporation. Nine public sites in city parks and beach parking were announced in November 2025, each able to charge two cars and three two-wheelers at a time." },
  { q: "Does Relux have chargers on Tamil Nadu highways?", a: "Yes. Relux has partnered with NHEV toll plazas and runs DC fast chargers at toll plazas, highway hotels and bypasses, grouped by corridor on the Highway EV charging page." },
  { q: "Is there a subsidy for EV charging stations in Tamil Nadu?", a: "The Tamil Nadu EV Policy 2023 offers a 25% capital subsidy on charging equipment for qualifying public stations, and EVs are exempt from road tax till 31 December 2027. See the Tamil Nadu EV policy page for caps and tariff." },
  { q: "Can I start a Relux EV charging station in Tamil Nadu?", a: "Yes. Host a Relux charger on your land with zero investment, or own one through the franchise — 60 kW from ₹10 lakh, 120 kW from ₹20 lakh, 240 kW Super Hub ₹1 crore — with site assessment before you invest." },
];

export default async function TamilNaduPage() {
  const all = await loadGeoStations();
  const tnGroup = stationsByState(all).find((g) => g.state === "Tamil Nadu");
  const tn = (tnGroup?.items ?? []) as typeof all;
  const tnCities = CITIES.filter((c) => c.state === "Tamil Nadu")
    .map((c) => ({ city: c, count: stationsNearCity(all, c).length }))
    .filter((c) => c.count >= MIN_STATIONS_PER_PAGE);
  const corridors = CORRIDORS.map((c) => ({ corridor: c, items: stationsOnCorridor(all, c) }))
    .filter((c) => c.items.length >= MIN_STATIONS_PER_PAGE && c.items.some((i) => tn.includes(i.station)));
  const chennai = CITIES.find((c) => c.slug === "chennai");
  const open24 = tn.filter((s) => !s.operating_hours || /24/.test(s.operating_hours)).length;

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${URL}#webpage`,
        url: URL,
        name: "Relux Electric EV charging in Tamil Nadu",
        description: DESCRIPTION,
        dateModified: UPDATED,
        publisher: { "@id": ORG_ID },
        about: { "@type": "AdministrativeArea", name: "Tamil Nadu, India" },
        citation: SOURCES.map((s) => s.href),
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: tn.length,
          itemListElement: tn.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${SITE_URL}${stationPath(s)}` })),
        },
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "EV charging in Tamil Nadu", url: URL },
      ]),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Relux Electric · Tamil Nadu"
        title="EV Charging in Tamil Nadu"
        highlight="built by Relux Electric"
        intro={`Chennai-headquartered Relux Electric has built EV charging infrastructure in Tamil Nadu since 2012 — ${tn.length} listed stations across cities and highways, public charging with Greater Chennai Corporation, and 500 stations planned under the TNGECL rollout.`}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "EV charging in Tamil Nadu", href: "/ev-charging-tamil-nadu" },
        ]}
        cta={{ label: "Open the live map", href: "/locations" }}
      />

      <Band title="Relux in Tamil Nadu at a glance">
        <StatRow
          stats={[
            { value: String(tn.length), label: "Listed stations in Tamil Nadu" },
            { value: "500", label: "Stations planned with TNGECL" },
            { value: "9", label: "GCC public sites in Chennai" },
            { value: "₹330 Cr", label: "MoU with TN Government (GIM 2024)" },
          ]}
        />
      </Band>

      <Band tone="dark" title="What Relux has done in Tamil Nadu" lead="Government and public-sector charging projects, highway chargers and OEM partnerships across the state.">
        <Cards
          tone="dark"
          items={[
            { title: "₹330 crore MoU with the Tamil Nadu Government", text: "Signed at the Global Investors Meet in January 2024: 150 fast-charging stations and 5 ultra-fast charging hubs of 500 kW each across Tamil Nadu over five years." },
            { title: "TNGECL statewide rollout", text: "Partnership with Tamil Nadu Green Energy Corporation Limited (October 2025) for 500 EV charging stations on government-owned land, bus depots and municipal sites, starting with a joint feasibility study." },
            { title: "Greater Chennai Corporation public charging", text: "Nine public charging sites in Chennai parks and beach parking announced in November 2025 — the first phase of the 500 — each about 500 sq ft, charging two cars and three two-wheelers at a time with fast charging for cars." },
            { title: "Highway and toll-plaza chargers", text: "30–180 kW DC fast chargers at toll plazas (Vaniyambadi, Mettupatti, Krishnagiri), highway hotels and bypasses on the Chennai–Bengaluru, Chennai–Coimbatore, Chennai–Trichy, NH 44 and ECR corridors." },
            { title: "OEM partnerships", text: "Strategic partnerships with Audi and Kia, and an MoU with MG, letting their EV customers charge on the Relux network." },
            { title: "Ministry of Power compliant", text: "Every installation follows Ministry of Power guidelines for EV charging infrastructure, with 24/7 monitoring and regional-language support." },
            { title: "Backed by real capital", text: "Around ₹250 crore in cumulative project funding raised to roll out new stations, with 100% founder equity retained." },
          ]}
        />
      </Band>

      {chennai?.projects && (
        <Band title={chennai.projects.title} lead={chennai.projects.text}>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {chennai.projects.sites.map((site) => (
              <li key={site} className="bg-[#d2f8db] rounded-2xl p-4 font-bold text-black">{site}</li>
            ))}
          </ul>
        </Band>
      )}

      <Band title="Government partnerships in the news" lead="Relux Electric's Tamil Nadu projects as reported by the press.">
        <Table
          head={["When", "What was announced", "Reported by"]}
          rows={[
            ["Jan 2024", "₹330 crore MoU with the Tamil Nadu Government at the Global Investors Meet: 150 fast-charging stations and 5 ultra-fast 500 kW hubs over five years.", <a key="ani" href={SOURCES[0].href} target="_blank" rel="noopener noreferrer" className="text-[#00b14f] font-bold hover:underline">ANI</a>],
            ["Oct 2025", "Partnership with TNGECL to set up 500 EV charging stations across Tamil Nadu, beginning with a feasibility study of government-owned land.", <a key="dt1" href={SOURCES[1].href} target="_blank" rel="noopener noreferrer" className="text-[#00b14f] font-bold hover:underline">DT Next</a>],
            ["Oct 2025", "Statewide rollout to cover municipal bodies, bus depots and other public locations; Tamil Nadu has about 1,300 charging stations and is building a digital map of them.", <a key="acp" href={SOURCES[2].href} target="_blank" rel="noopener noreferrer" className="text-[#00b14f] font-bold hover:underline">Autocar Professional</a>],
            ["Nov 2025", "Nine public charging sites with Greater Chennai Corporation at Marina Beach, Besant Nagar Beach and city parks — the first phase of the 500-station plan.", <a key="dt2" href={SOURCES[4].href} target="_blank" rel="noopener noreferrer" className="text-[#00b14f] font-bold hover:underline">DT Next</a>],
            ["Nov 2025", "Each GCC site is about 500 sq ft and charges two cars and three two-wheelers at a time, with fast charging for four-wheelers.", <a key="emp" href={SOURCES[5].href} target="_blank" rel="noopener noreferrer" className="text-[#00b14f] font-bold hover:underline">EMobility+</a>],
            ["2026", "Highway presence on the Bengaluru–Chennai, Chennai–Coimbatore and Chennai–Trichy corridors with 30–180 kW fast chargers; target of 50+ highway corridors in two to three years.", <a key="evr" href={SOURCES[7].href} target="_blank" rel="noopener noreferrer" className="text-[#00b14f] font-bold hover:underline">EVreporter</a>],
          ]}
        />
      </Band>

      <Band tone="dark" title="Relux milestones in Tamil Nadu">
        <ol className="space-y-4">
          {MILESTONES.map((m) => (
            <li key={m.year} className="flex gap-5 items-start">
              <span className="text-[#00b14f] font-black text-lg w-14 shrink-0">{m.year}</span>
              <span className="text-white/80 leading-relaxed">{m.text}</span>
            </li>
          ))}
        </ol>
      </Band>

      {tnCities.length > 0 && (
        <Band title="EV charging by city in Tamil Nadu" lead="Pick a city to see the nearest Relux stations with hours and directions.">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tnCities.map(({ city, count }) => (
              <Link key={city.slug} href={`/ev-charging-stations/${city.slug}`} className="block bg-white border border-black/10 hover:border-[#00b14f]/60 rounded-3xl p-6 transition-colors">
                <h3 className="text-xl font-black text-black">EV charging in {city.name}</h3>
                <p className="text-zinc-600 text-sm mt-2">{city.nearby}</p>
                <p className="text-[#00b14f] font-bold text-sm mt-4">{count} stations →</p>
              </Link>
            ))}
          </div>
        </Band>
      )}

      {corridors.length > 0 && (
        <Band tone="dark" title="Highway EV charging in Tamil Nadu" lead="Fast chargers along the state's main highways, listed in driving order.">
          <LinkList links={corridors.map(({ corridor, items }) => ({ href: `/highway-ev-charging/${corridor.slug}`, label: corridor.name, text: `${corridor.highway} · ${items.length} stations · ${corridor.route}` }))} />
        </Band>
      )}

      <Band title="All Relux stations in Tamil Nadu" lead={`${tn.length} listed stations, ${open24} open 24 x 7.`}>
        <StationGrid items={tn.map((s) => ({ station: s, note: s.city }))} />
      </Band>

      <Band tone="dark" title="Tamil Nadu EV policy for charging investors">
        <Cards
          tone="dark"
          items={[
            { title: "Road tax: 100% exempt till 31 Dec 2027", text: "Motor vehicle tax exemption for transport and non-transport EVs, extended in December 2025." },
            { title: "25% subsidy on charging equipment", text: "Up to ₹10 lakh per public fast-charging station for the first 200 stations under the Tamil Nadu EV Policy 2023." },
            { title: "20,000 public chargers by 2031", text: "State target announced in July 2026 under a public–private partnership model." },
          ]}
        />
        <p className="mt-5"><Link href="/tamil-nadu-ev-policy" className="text-[#00b14f] font-bold hover:underline">Read the full Tamil Nadu EV policy guide →</Link></p>
      </Band>

      <Band title="Frequently asked questions">
        <Faq faqs={FAQS} />
      </Band>

      <Band tone="dark" title="Sources">
        <ul className="space-y-2 text-sm">
          {SOURCES.map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-[#00b14f] font-bold hover:underline">{s.label}</a>
            </li>
          ))}
        </ul>
        <p className="text-xs text-white/50 mt-4">Project figures are as announced in the reports above; station counts on this page come from the live Relux network listing.</p>
      </Band>

      <Band title="Related">
        <LinkList links={[{ href: "/ev-charging-stations", label: "Stations by city" }, { href: "/highway-ev-charging", label: "Highway EV charging" }, { href: "/tamil-nadu-ev-policy", label: "Tamil Nadu EV policy & tariff" }, { href: "/about", label: "About Relux Electric" }]} />
      </Band>

      <CtaBand
        title="Start an EV charging station in Tamil Nadu"
        text="Host a Relux charger with zero investment, or own a station through the franchise. Relux assesses your site and power before you invest."
        primary={{ label: "Franchise models", href: "/business/franchise" }}
        secondary={{ label: "Host a charger", href: "/business/zero-investment" }}
      />
    </main>
  );
}
