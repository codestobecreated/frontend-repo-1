import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { Band, Cards, CtaBand, Faq, JsonLd, LandingHero, LinkList, Table } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/tamil-nadu-ev-policy`;
const UPDATED = "2026-10-23";
const TITLE = "Tamil Nadu EV Policy 2023: Subsidy & Road Tax | Relux";
const DESCRIPTION =
  "Tamil Nadu EV Policy 2023 for EV buyers and charging investors: road tax exemption till 2027, 25% charging equipment subsidy and tariff rules.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["Tamil Nadu EV policy 2023", "TN EV charging subsidy", "Tamil Nadu EV road tax exemption", "TNEB EV charging tariff", "Tamil Nadu EV charging station tariff", "TN 20000 EV charging stations"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric", type: "article" },
};

const SOURCES = [
  { label: "Tamil Nadu EV Policy 2023 — summary (EVreporter, Feb 2023)", href: "https://evreporter.com/tamil-nadu-electric-vehicles-policy/" },
  { label: "Charging subsidy caps (Circuit Digest, 2023)", href: "https://circuitdigest.com/news/how-tamil-nadu%E2%80%99s-new-ev-policy-will-perk-up-the-sector%E2%80%99s-growth-in-india" },
  { label: "Road tax exemption extended to 2027 (The Federal, Dec 2025)", href: "https://thefederal.com/category/states/south/tamil-nadu/tamil-nadu-ev-road-tax-exemption-till-dec-31-2027-223729" },
  { label: "EV charging tariff from 1 July 2025 (DT Next, Jul 2025)", href: "https://www.dtnext.in/news/tamilnadu/ev-charging-operators-in-tn-face-higher-power-bills-after-tariff-hike-839355" },
  { label: "20,000 public charging stations by 2031 (DT Next, Jul 2026)", href: "https://www.dtnext.in/news/tamilnadu/tn-government-targets-20000-public-ev-charging-stations-by-2031" },
  { label: "Ministry of Power charging guidelines 2024 (Mercom India)", href: "https://www.mercomindia.com/ministry-of-power-releases-ev-charging-infrastructure-guidelines" },
  { label: "PM E-DRIVE charging-station guidelines (Powerline, Oct 2025)", href: "https://powerline.net.in/2025/10/01/mhi-issues-operational-guidelines-for-the-deployment-of-ev-pcs-under-pm-e-drive/" },
];

const FAQS = [
  { q: "Is there road tax on electric vehicles in Tamil Nadu?", a: "No — Tamil Nadu exempts electric vehicles from motor vehicle tax. The 100% exemption that ran to 31 December 2025 was extended by a December 2025 order to 31 December 2027, for both transport and non-transport EVs." },
  { q: "What subsidy does Tamil Nadu give for EV charging stations?", a: "The Tamil Nadu EV Policy 2023 offers a 25% capital subsidy on charging equipment and machinery: up to ₹10 lakh per station for the first 200 public fast-charging stations, up to ₹1 lakh for 500 public slow-charging stations, and up to ₹2 lakh for the first 200 public battery-swapping stations, for stations that meet Ministry of Power guidelines." },
  { q: "What is the electricity tariff for EV charging stations in Tamil Nadu?", a: "EV charging stations are billed under a dedicated EV tariff with time-of-day rates. From 1 July 2025 the energy charge was reported as ₹6.50/kWh in solar hours (9 AM–4 PM), ₹9.75/kWh at peak (6–9 AM and 6–10 PM) and ₹8.10/kWh at night, plus a fixed charge (₹304/kVA per month for HT connections)." },
  { q: "Do I need a licence to start an EV charging station in Tamil Nadu?", a: "No. Under the Ministry of Power's 2024 guidelines, setting up and operating a public EV charging station is a de-licensed activity; you need an electricity connection with adequate sanctioned load from the DISCOM." },
  { q: "How many EV charging stations does Tamil Nadu plan?", a: "In July 2026 the state set a target of 20,000 public EV charging stations by 2031 under a public–private partnership model, and allowed EV sub-metering inside existing HT premises billed on energy charges only." },
  { q: "What tariff applies if I charge my EV at home in Tamil Nadu?", a: "Charging from an existing home socket is billed under your domestic tariff. A separate EV connection is billed under the EV charging category." },
];

export default function TamilNaduEvPolicyPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${URL}#article`,
        mainEntityOfPage: URL,
        headline: "Tamil Nadu EV Policy 2023: incentives, charging subsidy and tariff",
        description: DESCRIPTION,
        image: OG_IMAGE_URL,
        datePublished: UPDATED,
        dateModified: UPDATED,
        author: { "@id": ORG_ID },
        publisher: { "@id": ORG_ID },
        inLanguage: "en-IN",
        about: { "@type": "Legislation", name: "Tamil Nadu Electric Vehicles Policy 2023", legislationJurisdiction: "Tamil Nadu, India" },
        citation: SOURCES.map((s) => s.href),
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Tamil Nadu EV policy", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, FAQS),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Policy guide · updated October 2026"
        title="Tamil Nadu EV Policy 2023:"
        highlight="incentives & charging tariff"
        intro="What Tamil Nadu offers EV buyers and charging-station investors — road tax, capital subsidy, electricity tariff and the 2026 updates — with sources."
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Tamil Nadu EV policy", href: "/tamil-nadu-ev-policy" },
        ]}
      />

      <Band title="At a glance">
        <Cards
          items={[
            { title: "Road tax: 100% exempt till 31 Dec 2027", text: "Motor vehicle tax exemption for transport and non-transport EVs, extended in December 2025 from the earlier 31 Dec 2025 deadline." },
            { title: "Charging subsidy: 25% of equipment", text: "Up to ₹10 lakh per public fast-charging station (first 200), ₹1 lakh per public slow-charging station (500), ₹2 lakh per battery-swap station (first 200)." },
            { title: "20,000 public chargers by 2031", text: "State target announced in July 2026 under a PPP model, with EV sub-metering allowed inside existing HT premises." },
          ]}
        />
      </Band>

      <Band tone="dark" title="Incentives for charging-station investors">
        <div className="bg-white rounded-3xl p-2">
          <Table
            head={["Station type", "Subsidy", "Cap per station", "Eligible stations"]}
            rows={[
              ["Public fast charging", "25% of equipment & machinery", "₹10 lakh", "First 200"],
              ["Public slow charging", "25% of equipment & machinery", "₹1 lakh", "500"],
              ["Private fast charging (e-aggregators)", "25% of equipment & machinery", "₹10 lakh", "First 50"],
              ["Public battery swapping", "25% of equipment & machinery", "₹2 lakh", "First 200"],
            ]}
          />
        </div>
        <p className="text-xs text-white/50 mt-3">Stations must follow Ministry of Power charging guidelines. Caps are reported per station; confirm current availability with the state nodal agency before investing.</p>
      </Band>

      <Band title="EV charging electricity tariff in Tamil Nadu" lead="Dedicated EV charging category with time-of-day energy charges, as reported from 1 July 2025.">
        <Table
          head={["Time of day", "Energy charge"]}
          rows={[
            ["Solar hours, 9 AM – 4 PM", "₹6.50 / kWh"],
            ["Peak, 6–9 AM and 6–10 PM", "₹9.75 / kWh"],
            ["Night, 10 PM – 6 AM", "₹8.10 / kWh"],
            ["Fixed charge (HT connection)", "₹304 / kVA per month"],
          ]}
        />
        <p className="text-xs text-zinc-500 mt-3">Home charging from an existing socket is billed at the domestic tariff. Check the latest TNERC order for your connection.</p>
      </Band>

      <Band tone="dark" title="Central rules that also apply">
        <Cards
          tone="dark"
          items={[
            { title: "No licence needed", text: "Setting up and running a public charging station is de-licensed under the Ministry of Power's 2024 guidelines." },
            { title: "Tariff and service charge caps", text: "Supply tariff for charging stations is capped at the average cost of supply until March 2028 (0.7× in solar hours, 1.3× otherwise), and DC service charges are capped per unit." },
            { title: "PM E-DRIVE", text: "Central support for public chargers at government sites, transit hubs, municipal parking and toll plazas — up to 100% at government offices with free public access." },
          ]}
        />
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
        <p className="text-xs text-white/50 mt-4">This page summarises published reports for general information; it is not legal advice. Refer to the official G.O. and TNERC orders.</p>
      </Band>

      <Band title="Related">
        <LinkList links={[{ href: "/ev-charging-station-cost", label: "EV charging station cost guide" }, { href: "/pricing", label: "How EV charging is priced" }, { href: "/business/franchise", label: "Relux franchise models" }, { href: "/solar-ev-charging-station", label: "Solar EV charging" }]} />
      </Band>

      <CtaBand title="Start a charging station in Tamil Nadu" text="Relux assesses your site, power and eligibility before you invest." primary={{ label: "Franchise models", href: "/business/franchise" }} secondary={{ label: "Zero investment hosting", href: "/business/zero-investment" }} />
    </main>
  );
}
