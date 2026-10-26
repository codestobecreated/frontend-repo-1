import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { DEFAULT_MODELS } from "@/app/business/franchise/include/franchiseModelsData";
import { Band, Cards, CtaBand, Faq, JsonLd, LandingHero, LinkList, Table } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/ev-charging-station-cost`;
const UPDATED = "2026-10-23";
const TITLE = "EV Charging Station Cost in India 2026 | Relux";
const DESCRIPTION =
  "EV charging station cost in India: Relux 60 kW from ₹10 lakh, 120 kW ₹20 lakh, 240 kW Super Hub ₹1 crore. Space, power, subsidy and payback.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["EV charging station cost in India", "EV charging station setup cost", "60 kW DC charger price", "120 kW EV charger price", "240 kW charging station cost", "EV charging station subsidy", "PM E-DRIVE charging subsidy", "Tamil Nadu EV charging subsidy", "EV charging station ROI"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric", type: "article" },
};

const INCLUDED = [
  { title: "Charging equipment", text: "The DC fast charger selected for your location and capacity — ARAI certified with IP55/IP66 protection." },
  { title: "Electrical infrastructure", text: "Power infrastructure required to safely support the charging setup." },
  { title: "Site & civil work", text: "The physical setup that makes the location ready for charging operations." },
  { title: "Software & connectivity", text: "CMS and network connectivity for monitoring, payments and station management, plus listing in the Relux Electric app." },
  { title: "Installation & commissioning", text: "Technical execution from setup through station commissioning." },
  { title: "Operations & support", text: "Ongoing technical assistance after go-live, with a 2-year warranty and maintenance from Relux." },
];

const SOURCES = [
  { label: "Ministry of Power, EV charging guidelines 2024 (Mercom India, Sep 2024)", href: "https://www.mercomindia.com/ministry-of-power-releases-ev-charging-infrastructure-guidelines" },
  { label: "PM E-DRIVE charging-station guidelines (Powerline, Oct 2025)", href: "https://powerline.net.in/2025/10/01/mhi-issues-operational-guidelines-for-the-deployment-of-ev-pcs-under-pm-e-drive/" },
  { label: "Tamil Nadu EV Policy 2023 summary (EVreporter)", href: "https://evreporter.com/tamil-nadu-electric-vehicles-policy/" },
  { label: "Tamil Nadu EV charging tariff from July 2025 (DT Next)", href: "https://www.dtnext.in/news/tamilnadu/ev-charging-operators-in-tn-face-higher-power-bills-after-tariff-hike-839355" },
];

export default function CostPage() {
  const faqs = [
    {
      q: "How much does an EV charging station cost in India?",
      a: `With Relux Electric, a 60 kW DC fast-charging station costs ${DEFAULT_MODELS[0].price}, a 120 kW station ${DEFAULT_MODELS[1].price} and a 240 kW Super Hub ${DEFAULT_MODELS[2].price}. The investment covers the charger, electrical and civil work, software, installation and support.`,
    },
    {
      q: "How much space do I need for a DC fast charging station?",
      a: `About ${DEFAULT_MODELS[0].space} for 60 kW, ${DEFAULT_MODELS[1].space} for 120 kW and ${DEFAULT_MODELS[2].space} for a 240 kW Super Hub, with 24×7 three-phase power and adequate sanctioned load.`,
    },
    {
      q: "What is the payback period of an EV charging station?",
      a: "Relux expects an ROI period of 3–5 years, depending on traffic, location, electricity tariff and charger utilisation. Relux does not promise a guaranteed ROI; use the ROI calculator on the franchise page to model your site.",
    },
    {
      q: "Is there a subsidy for EV charging stations?",
      a: "Under PM E-DRIVE (2025 guidelines) the central government supports public chargers at locations such as government offices, transit hubs, municipal parking and toll plazas. Tamil Nadu's EV Policy 2023 offers a 25% capital subsidy on equipment for public charging stations that meet Ministry of Power guidelines. Check the current scheme rules before applying.",
    },
    {
      q: "Do I need a licence to set up an EV charging station?",
      a: "No. Under the Ministry of Power's 2024 guidelines, setting up and running a public charging station is a de-licensed activity; you still need an electricity connection with adequate sanctioned load.",
    },
    {
      q: "Can I start an EV charging station without investment?",
      a: "Yes. With Relux's Zero Investment model you provide the space and Relux funds, installs, owns and maintains the station; you earn a revenue share from every charging session.",
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${URL}#article`,
        mainEntityOfPage: URL,
        headline: "EV charging station cost in India (2026): 60, 120 and 240 kW",
        description: DESCRIPTION,
        image: OG_IMAGE_URL,
        datePublished: UPDATED,
        dateModified: UPDATED,
        author: { "@id": ORG_ID },
        publisher: { "@id": ORG_ID },
        inLanguage: "en-IN",
        citation: SOURCES.map((s) => s.href),
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Business", url: `${SITE_URL}/business` },
        { name: "EV charging station cost", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, faqs),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Cost guide · updated October 2026"
        title="EV Charging Station Cost in India:"
        highlight="60, 120 & 240 kW"
        intro={`A DC fast-charging station with Relux Electric starts at ${DEFAULT_MODELS[0].price} for 60 kW. Here is what each model costs, what the price includes, the running costs and the subsidies that can lower it.`}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Business", href: "/business" },
          { name: "EV charging station cost", href: "/ev-charging-station-cost" },
        ]}
        cta={{ label: "Calculate your ROI", href: "/business/franchise" }}
      />

      <Band title="What each model costs" lead="Depending on the charger power that you choose, your investment and income can be illustrated as follows.">
        <Table
          head={["Model", "Investment", "Space", "Illustrative units / month", "Illustrative income / month"]}
          rows={DEFAULT_MODELS.map((m) => [`${m.title} (${m.capacity})`, m.price, m.space, m.units, m.income])}
        />
        <p className="text-xs text-zinc-500 mt-3">All transactions are GST billed; payment by RTGS/bank transfer with 100% advance before charger procurement.</p>
      </Band>

      <Band tone="dark" title="What the investment covers">
        <Cards tone="dark" items={INCLUDED} />
      </Band>

      <Band title="Running costs to plan for">
        <Table
          head={["Cost", "What to expect"]}
          rows={[
            ["Electricity", "Billed by your DISCOM per kWh. In Tamil Nadu the EV tariff reported from July 2025 is about ₹6.50/kWh in solar hours (9 AM–4 PM), ₹9.75 at peak and ₹8.10 at night, plus a fixed demand charge — confirm with TANGEDCO for your connection."],
            ["Land", "Own land, a long-term lease (typically 5–10 years), or host with Relux under Zero Investment. Government land is offered on revenue share of ₹1 per kWh under the 2024 Ministry of Power guidelines."],
            ["Maintenance", "Covered by Relux for the first 2 years from purchase; Relux's CMS updates software over the air."],
            ["Licence", "None needed — public EV charging is de-licensed under the Ministry of Power guidelines."],
          ]}
        />
      </Band>

      <Band tone="dark" title="Ways to lower the upfront cost">
        <Cards
          tone="dark"
          items={[
            { title: "Zero Investment hosting", text: "Provide the space; Relux funds, owns and maintains the station and shares the revenue with you." },
            { title: "Charger as a Service", text: "You prepare the site and power; Relux provides the charger on lease with installation, maintenance and software, and you keep the charging revenue." },
            { title: "Government subsidies", text: "PM E-DRIVE supports public chargers at government sites, transit hubs, municipal parking and toll plazas; Tamil Nadu offers a 25% capital subsidy on equipment for qualifying public stations." },
          ]}
        />
      </Band>

      <Band title="Frequently asked questions">
        <Faq faqs={faqs} />
      </Band>

      <Band title="Sources" lead="Policy and tariff figures change; check the latest order before you invest.">
        <ul className="space-y-2 text-sm">
          {SOURCES.map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-[#00964a] font-bold hover:underline">{s.label}</a>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <h3 className="text-2xl md:text-3xl font-black tracking-tight text-black mb-6">Explore more</h3>
          <LinkList
            links={[
              { href: "/business/franchise", label: "Franchise models & ROI calculator" },
              { href: "/business/refundable-franchise", label: "Refundable franchise explained" },
              { href: "/business/compare", label: "Franchise vs CaaS vs Zero Investment" },
            ]}
          />
        </div>
      </Band>

      <CtaBand
        title="Get a site-specific cost estimate"
        text="Relux assesses your location, power availability and traffic before you invest."
        primary={{ label: "Talk to the franchise team", href: "/contact" }}
        secondary={{ label: "Call +91-9884866993", href: "tel:+919884866993" }}
      />
    </main>
  );
}
