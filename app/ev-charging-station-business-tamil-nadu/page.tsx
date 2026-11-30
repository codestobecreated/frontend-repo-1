import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { DEFAULT_MODELS } from "@/app/business/franchise/include/franchiseModelsData";
import { Band, Cards, CtaBand, Faq, JsonLd, LandingHero, Table } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/ev-charging-station-business-tamil-nadu`;
const UPDATED = "2026-11-30";
const TITLE = "EV Charging Station Business in Tamil Nadu | Relux";
const DESCRIPTION =
  "Start an EV charging station business in Tamil Nadu with Relux: 60 kW from ₹10 lakh, 120 kW ₹20 lakh, 240 kW Super Hub ₹1 crore. Locations, subsidy and ROI period.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "EV charging station business Tamil Nadu",
    "start EV charging station Tamil Nadu",
    "EV charging franchise Tamil Nadu",
    "EV charging station investment Chennai",
    "Tamil Nadu EV charging subsidy",
    "EV charging business Coimbatore",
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
    q: "How much does it cost to start an EV charging station business in Tamil Nadu?",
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
        eyebrow="Tamil Nadu · EV charging business"
        title="Start an EV Charging Station Business in"
        highlight="Tamil Nadu"
        intro="Own an EV charging station in Tamil Nadu with Relux Electric. Choose a model that fits your site, see what each one costs and what the state's EV policy adds."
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

      <Band tone="dark" title="Questions about starting in Tamil Nadu">
        <Faq faqs={FAQS} tone="dark" />
      </Band>

      <CtaBand
        title="Ready to start your EV charging business in Tamil Nadu?"
        text="Tell us about your site and we will assess it before you invest."
        primary={{ label: "Contact Relux", href: "/contact" }}
        secondary={{ label: "View franchise models", href: "/business/franchise" }}
      />
    </main>
  );
}
