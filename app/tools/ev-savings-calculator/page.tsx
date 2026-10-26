import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { RELUX_TARIFF_PER_KWH } from "@/app/ui/evModels";
import { Band, CtaBand, Faq, JsonLd, LandingHero, LinkList, Table } from "@/app/ui/landing";
import EvSavingsCalculator from "../EvSavingsCalculator";

export const dynamic = "force-static";

const URL = `${SITE_URL}/tools/ev-savings-calculator`;
const TITLE = "EV vs Petrol Cost Calculator – Cost per km | Relux";
const DESCRIPTION =
  "Compare EV and petrol running cost per km, month and year in India, with home and public fast charging. Chennai petrol price and Relux tariff pre-filled.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["EV vs petrol cost per km", "electric car running cost India", "EV savings calculator", "EV charging cost per km", "is EV cheaper than petrol"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};

// Worked example with the calculator's defaults (Chennai petrol ₹107.76/L on 15 Oct 2026, 15 km/L, 7 km/kWh).
const PETROL_PER_KM = 107.76 / 15;
const FAST_PER_KM = RELUX_TARIFF_PER_KWH / 7;
const HOME_PER_KM = 8 / 7;

const FAQS = [
  {
    q: "What is the running cost of an electric car per km in India?",
    a: `Divide the electricity price by the car's efficiency. At 7 km/kWh, fast charging at ₹${RELUX_TARIFF_PER_KWH}/kWh costs about ₹${FAST_PER_KM.toFixed(2)}/km and home charging at ₹8/kWh about ₹${HOME_PER_KM.toFixed(2)}/km, against about ₹${PETROL_PER_KM.toFixed(2)}/km for a 15 km/L petrol car at ₹107.76/L.`,
  },
  {
    q: "Is public fast charging more expensive than home charging?",
    a: "Yes. Public DC charging includes the station's electricity tariff, a service charge for the charger and site, and 18% GST, so it costs more per kWh than a home connection — but it is still cheaper per km than petrol for most cars.",
  },
  {
    q: "How can I lower my EV running cost?",
    a: "Charge at home or at work for daily driving, use fast chargers for trips, and avoid charging to 100% on DC. Under time-of-day tariffs, daytime (solar-hour) electricity is usually cheapest.",
  },
];

export default function EvSavingsPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${URL}#app`,
        name: "EV vs petrol running cost calculator",
        url: URL,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: 0, priceCurrency: "INR" },
        description: DESCRIPTION,
        publisher: { "@id": ORG_ID },
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "EV vs petrol calculator", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, FAQS),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Free tool"
        title="EV vs petrol"
        highlight="cost calculator"
        intro="Enter how far you drive and how you charge — see your running cost per km, per month and per year."
        crumbs={[
          { name: "Home", href: "/" },
          { name: "EV vs petrol calculator", href: "/tools/ev-savings-calculator" },
        ]}
      />
      <Band tone="dark" title="Calculate your savings">
        <EvSavingsCalculator />
      </Band>
      <Band title="Cost per km at a glance" lead="Worked example: 7 km/kWh EV vs a 15 km/L petrol car, Chennai petrol at ₹107.76/L (15 Oct 2026).">
        <Table
          head={["Option", "Energy price", "Cost per km", "Cost per 1,000 km"]}
          rows={[
            ["Petrol car", "₹107.76 / litre", `₹${PETROL_PER_KM.toFixed(2)}`, `₹${Math.round(PETROL_PER_KM * 1000).toLocaleString("en-IN")}`],
            ["EV — Relux fast charging", `₹${RELUX_TARIFF_PER_KWH} / kWh`, `₹${FAST_PER_KM.toFixed(2)}`, `₹${Math.round(FAST_PER_KM * 1000).toLocaleString("en-IN")}`],
            ["EV — home charging", "₹8 / kWh (assumed)", `₹${HOME_PER_KM.toFixed(2)}`, `₹${Math.round(HOME_PER_KM * 1000).toLocaleString("en-IN")}`],
          ]}
        />
      </Band>
      <Band tone="dark" title="Frequently asked questions">
        <Faq faqs={FAQS} tone="dark" />
      </Band>
      <Band title="Related">
        <LinkList links={[{ href: "/charge", label: "Charging cost by car model" }, { href: "/pricing", label: "How Relux charging is priced" }, { href: "/tools/charging-time-calculator", label: "Charging time calculator" }]} />
      </Band>
      <CtaBand title="Charge for less than petrol" text="Find Relux DC chargers across South India." primary={{ label: "Find a station", href: "/locations" }} />
    </main>
  );
}
