import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { DEFAULT_MODELS } from "@/app/business/franchise/include/franchiseModelsData";
import Link from "next/link";
import { Band, Cards, CtaBand, Faq, JsonLd, LandingHero, LinkList, Table } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/ev-charging-station-business-tamil-nadu`;
const UPDATED = "2026-12-08";
const TITLE = "EV Charging Station Franchise in Tamil Nadu | Relux Electric";
const DESCRIPTION =
  "Start an EV charging station franchise in Tamil Nadu with Relux: 60 kW from ₹10 lakh, 120 kW ₹20 lakh, EMI options, 25% state subsidy, Chennai to Coimbatore locations and ROI.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "EV charging station franchise in Tamil Nadu",
    "EV charging station business Tamil Nadu",
    "start EV charging station Tamil Nadu",
    "EV charging franchise Tamil Nadu",
    "EV franchise in Chennai",
    "EV charging station investment Chennai",
    "Tamil Nadu EV charging subsidy",
    "EV charging business Coimbatore",
    "EV charging station on EMI Tamil Nadu",
  ],
  alternates: { canonical: URL },
  robots: { index: true, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric", images: [OG_IMAGE_URL] },
};

const WAYS = [
  { title: "Franchise", text: "Bring the site and Relux brings the charger, installation, software and operational support. Models start at 60 kW." },
  { title: "Zero investment", text: "Provide the space and Relux funds, installs, owns and maintains the station. You earn a share of every charging session." },
  { title: "Site evaluation first", text: "Relux assesses space, power availability and traffic before you commit any investment." },
];

const TN_POINTS = [
  { title: "Capital subsidy", text: "Tamil Nadu's EV Policy 2023 offers a 25% capital subsidy on charging equipment for qualifying public fast-charging stations." },
  { title: "Road tax exemption", text: "EVs are exempt from road tax in Tamil Nadu until 31 December 2027, which keeps EV demand strong." },
  { title: "Statewide rollout", text: "Relux is partnering with Tamil Nadu Green Energy Corporation Limited (TNGECL) for 500 EV charging stations across the state." },
  { title: "20,000 chargers by 2031", text: "The state's Vetri Tamizhagam target is 20,000 public charging stations by 2031 under a public–private model, so demand for franchise sites keeps growing." },
  { title: "Chennai head office", text: "Relux Electric is headquartered in Guindy, Chennai. Site surveys, installation and service teams are local, not remote." },
  { title: "EMI for landowners", text: "Eligible Tamil Nadu landowners can start a 60 kW station with ₹20,000 upfront and ₹10,000 a month, or 120 kW with ₹50,000 and ₹20,000 a month. No CIBIL score needed." },
];

const TN_CITIES = [
  { href: "/ev-charging-stations/chennai", label: "Chennai", text: "Nine GCC public sites, IT corridors and OMR, ECR and GST Road traffic." },
  { href: "/ev-charging-stations/coimbatore", label: "Coimbatore", text: "Industrial hub on the Chennai–Coimbatore and Salem–Kochi corridors." },
  { href: "/ev-charging-stations/madurai", label: "Madurai", text: "NH44 junction for Trichy, Tirunelveli and Rameswaram traffic." },
  { href: "/ev-charging-stations/trichy", label: "Trichy", text: "Central Tamil Nadu stop on the Chennai–Madurai highway." },
  { href: "/ev-charging-stations/salem", label: "Salem", text: "NH44 corridor between Bengaluru and Madurai." },
];

const NEWS = [
  {
    label: "Relux Electric signs ₹330 crore MoU with Tamil Nadu Government (ANI, Jan 2024)",
    href: "https://www.aninews.in/news/business/business/relux-electric-signs-rs-330-cr-mou-with-tamil-nadu-government20240109182103/",
    note: "The 2024 Global Investors Meet agreement for fast-charging stations and ultra-fast hubs across the state.",
  },
  {
    label: "Relux Electric, TNGECL to deploy 500 EV charging stations across TN (DT Next, Oct 2025)",
    href: "https://www.dtnext.in/news/tamilnadu/relux-electric-tngecl-to-deploy-500-ev-charging-stations-across-tn-847600",
    note: "The state-owned TNGECL partnership, with a feasibility study to find government-owned land for the stations.",
  },
  {
    label: "Relux Electric and TNGECL to set up 500 EV charging stations in Tamil Nadu (EPR Magazine, Oct 2025)",
    href: "https://www.eprmagazine.com/power-update/relux-electric-and-tngecl-to-set-up-500-ev-charging-stations-in-tamil-nadu/",
    note: "Trade coverage of the same deal, focused on the power and energy sector.",
  },
  {
    label: "Tamil Nadu partners with Relux Electric for 500 EV charging stations (Autocar Professional, Oct 2025)",
    href: "https://www.autocarpro.in/news/tamil-nadu-partners-with-relux-electric-for-500-ev-charging-stations-128895",
    note: "Automotive trade report on the state's EV charging push and the Relux partnership.",
  },
  {
    label: "9 locations selected in Chennai to set up EV charging stations (DT Next, Nov 2025)",
    href: "https://www.dtnext.in/news/tamilnadu/9-locations-selected-in-chennai-to-set-up-ev-charging-stations-836689",
    note: "The Greater Chennai Corporation sites chosen for Relux's first phase in the city.",
  },
  {
    label: "Nine areas where GCC plans EV charging points in Chennai (Oneindia News, 2025)",
    href: "https://www.oneindia.com/chennai/ev-charging-station-locations-in-chennai-here-are-9-areas-where-gcc-plans-charging-points-4178339.html",
    note: "Lists the proposed areas, including Marina Beach and Besant Nagar parking, with the sites by name.",
  },
  {
    label: "Relux Electric, GCC to launch nine new charging stations (EMobility+, Nov 2025)",
    href: "https://emobilityplus.com/2025/11/14/chennai-accelerates-ev-push-relux-electric-gcc-to-launch-nine-new-charging-stations/",
    note: "EV industry coverage of the nine Chennai stations and the city's wider EV push.",
  },
];

const FAQS = [
  {
    q: "How can I start an EV charging station franchise in Tamil Nadu?",
    a: "Share your site details with Relux Electric, choose a franchise model (60 kW, 120 kW or 240 kW), and complete the site assessment. Relux's Chennai team surveys the site, checks power availability and traffic, then handles installation, software and support.",
  },
  {
    q: "How much does it cost to start an EV charging station franchise in Tamil Nadu?",
    a: `With Relux, a 60 kW DC fast-charging station starts at ${DEFAULT_MODELS[0].price}, a 120 kW station ${DEFAULT_MODELS[1].price} and a 240 kW Super Hub ${DEFAULT_MODELS[2].price}. The investment covers the charger, electrical and civil work, software, installation and support.`,
  },
  {
    q: "How much space is needed for an EV charging station in Tamil Nadu?",
    a: `About ${DEFAULT_MODELS[0].space} for 60 kW, ${DEFAULT_MODELS[1].space} for 120 kW and ${DEFAULT_MODELS[2].space} for a 240 kW Super Hub, with 24×7 three-phase power and adequate sanctioned load.`,
  },
  {
    q: "Which locations in Tamil Nadu suit an EV charging station?",
    a: "Hotels, restaurants, shopping complexes, commercial buildings, parking facilities, fleet hubs and highway properties with growing EV traffic are good locations. Chennai, Coimbatore, Madurai, Trichy and Salem are active EV corridors.",
  },
  {
    q: "What is the payback period for an EV charging station in Tamil Nadu?",
    a: "Relux expects an ROI period of 3–5 years, depending on traffic, location, electricity tariff and charger utilisation. Returns are not guaranteed; use the ROI calculator on the franchise page to model your site.",
  },
  {
    q: "Do I need a licence to run an EV charging station?",
    a: "No. Under the Ministry of Power's 2024 guidelines, running a public charging station is a de-licensed activity. You still need an electricity connection with adequate sanctioned load.",
  },
  {
    q: "Can I start an EV charging station franchise in Tamil Nadu on EMI?",
    a: "Yes. Eligible landowners in Tamil Nadu can start a 60 kW station with ₹20,000 upfront and ₹10,000 a month, or a 120 kW station with ₹50,000 upfront and ₹20,000 a month, paid directly to Relux Electric. No CIBIL score or extra security deposit is required.",
  },
  {
    q: "Can I start an EV charging station franchise in Chennai?",
    a: "Yes. Relux Electric is headquartered in Chennai and is installing nine public stations with the Greater Chennai Corporation. Franchise sites in Chennai are approved subject to location feasibility and sanctioned load.",
  },
  {
    q: "Can I use my own land in Tamil Nadu for a Relux franchise?",
    a: "Yes. Landowners in Tamil Nadu can apply for a franchise or the EMI plan, subject to site approval. Highway frontage, commercial parking and hotel or restaurant land are the strongest sites.",
  },
  {
    q: "Is the Tamil Nadu EV charging subsidy available to franchisees?",
    a: "The Tamil Nadu EV Policy 2023 gives a 25% capital subsidy on charging equipment, up to ₹10 lakh per public fast-charging station, for the first 200 stations. Eligibility depends on the station being public and on state approval; Relux helps with the application.",
  },
];

export default function TamilNaduBusinessPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${URL}#webpage`,
        url: URL,
        name: TITLE,
        description: DESCRIPTION,
        dateModified: UPDATED,
        inLanguage: "en-IN",
        publisher: { "@id": ORG_ID },
        about: { "@type": "AdministrativeArea", name: "Tamil Nadu, India" },
        citation: NEWS.map((n) => n.href),
        mainEntity: { "@id": `${URL}#faq` },
      },
      {
        "@type": "Service",
        "@id": `${URL}#service`,
        name: "EV Charging Station Franchise in Tamil Nadu",
        serviceType: "EV charging station franchise",
        provider: { "@id": ORG_ID },
        areaServed: [
          { "@type": "State", name: "Tamil Nadu" },
          ...TN_CITIES.map((c) => ({ "@type": "City", name: c.label })),
        ],
        description: DESCRIPTION,
        isRelatedTo: { "@id": `${SITE_URL}/business/franchise#service` },
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Business", url: `${SITE_URL}/business` },
        { name: "EV charging station business in Tamil Nadu", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, FAQS),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Tamil Nadu · EV charging franchise"
        title="EV Charging Station Franchise in"
        highlight="Tamil Nadu"
        intro="Own a Relux Electric EV charging station in Tamil Nadu. Chennai-based team, TNGECL partnership for 500 stations, 25% state subsidy on chargers and EMI plans for landowners. Choose a model that fits your site and see what it costs."
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Business", href: "/business" },
          { name: "Tamil Nadu", href: "/ev-charging-station-business-tamil-nadu" },
        ]}
        cta={{ label: "Explore franchise models", href: "/business/franchise" }}
      />

      <Band title="How you can start" lead="Pick the route that matches your land and budget.">
        <Cards items={WAYS} />
      </Band>

      <Band tone="dark" title="Investment by model" lead="Prices and space requirements for each Relux DC fast-charging model.">
        <Table
          head={["Model", "Investment", "Space"]}
          rows={DEFAULT_MODELS.map((m) => [`${m.title} (${m.capacity})`, m.price, m.space])}
        />
        <p className="text-xs text-zinc-400 mt-3">All transactions are GST billed; payment by RTGS/bank transfer with 100% advance before charger procurement.</p>
      </Band>

      <Band title="Why Tamil Nadu">
        <Cards items={TN_POINTS} />
      </Band>

      <Band tone="dark" title="Where in Tamil Nadu" lead="Cities and corridors where Relux already operates or is expanding. Each link opens the live station list for that city.">
        <LinkList links={TN_CITIES} />
        <p className="mt-5 text-sm text-zinc-400">
          Driver-side view of the network: <Link href="/ev-charging-tamil-nadu" className="text-[#00b14f] font-bold hover:underline">all Relux stations in Tamil Nadu</Link>
          {" · "}
          <Link href="/tamil-nadu-ev-policy" className="text-[#00b14f] font-bold hover:underline">Tamil Nadu EV policy guide</Link>
          {" · "}
          <Link href="/business/franchise" className="text-[#00b14f] font-bold hover:underline">all-India franchise models and ROI calculator</Link>
        </p>
      </Band>

      <Band title="In the news" lead="Relux's recent Tamil Nadu EV charging announcements, as reported by these publications.">
        <ul className="space-y-4 text-sm">
          {NEWS.map((n) => (
            <li key={n.href}>
              <a href={n.href} target="_blank" rel="noopener noreferrer" className="text-[#00964a] font-semibold hover:underline">
                {n.label}
              </a>
              <p className="text-zinc-600 mt-1">{n.note}</p>
            </li>
          ))}
        </ul>
      </Band>

      <Band title="Questions about an EV charging franchise in Tamil Nadu">
        <Faq faqs={FAQS} />
      </Band>

      <CtaBand
        title="Ready to start your EV charging station franchise in Tamil Nadu?"
        text="Tell us about your site and our Chennai team will assess it before you invest."
        primary={{ label: "Contact Relux", href: "/contact" }}
        secondary={{ label: "View franchise models", href: "/business/franchise" }}
        more={[{ label: "Zero investment hosting", href: "/business/zero-investment" }]}
      />
    </main>
  );
}
