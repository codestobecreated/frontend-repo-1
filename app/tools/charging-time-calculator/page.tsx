import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { EV_MODELS, RELUX_TARIFF_PER_KWH } from "@/app/ui/evModels";
import { Band, CtaBand, Faq, JsonLd, LandingHero, LinkList } from "@/app/ui/landing";
import ChargingTimeCalculator from "../ChargingTimeCalculator";

export const dynamic = "force-static";

const URL = `${SITE_URL}/tools/charging-time-calculator`;
const TITLE = "EV Charging Time Calculator – AC & DC (India) | Relux";
const DESCRIPTION =
  "How long your EV takes to charge on 3.3–22 kW AC or 30–240 kW DC chargers, kWh added and cost. Tata, MG, Mahindra, Hyundai, Kia, BYD and more.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["EV charging time calculator", "electric car charging time India", "how long to charge EV", "DC fast charging time", "kW vs kWh charging time"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};

const FAQS = [
  {
    q: "How is EV charging time calculated?",
    a: "Charging time ≈ energy needed (kWh) ÷ charging power (kW). Energy needed is battery size × the percentage you add. The power is the lower of what the charger can give and what the car can accept, and it drops above about 80% as the battery tapers.",
  },
  {
    q: "What is the difference between kW and kWh?",
    a: "kWh is energy — how much the battery holds or how much you add. kW is power — how fast energy flows. A 60 kW charger adding 30 kWh takes roughly half an hour at full speed.",
  },
  {
    q: "Why does my car charge slower than the charger's rating?",
    a: "Every car has a maximum DC power it accepts, and charging slows as the battery fills or when it is very hot or cold. A 240 kW charger cannot push more than the car's own limit.",
  },
  {
    q: "Why charge only to 80% on a fast charger?",
    a: "Above about 80% the car reduces power to protect the battery, so the last 20% can take as long as the first 60%. On trips it is usually faster to stop twice to 80% than once to 100%.",
  },
];

export default function ChargingTimeCalculatorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${URL}#app`,
        name: "EV charging time calculator",
        url: URL,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: 0, priceCurrency: "INR" },
        description: DESCRIPTION,
        publisher: { "@id": ORG_ID },
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Charging time calculator", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, FAQS),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Free tool"
        title="EV charging time"
        highlight="calculator"
        intro={`Pick your car, the charger and how much you want to add. Covers ${EV_MODELS.length} electric cars sold in India; costs use Relux's indicative ₹${RELUX_TARIFF_PER_KWH}/kWh.`}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Charging time calculator", href: "/tools/charging-time-calculator" },
        ]}
      />
      <Band tone="dark" title="Calculate">
        <ChargingTimeCalculator />
      </Band>
      <Band title="How it works">
        <Faq faqs={FAQS} />
      </Band>
      <Band tone="dark" title="Charging guides by car">
        <div className="flex flex-wrap gap-2">
          {EV_MODELS.map((m) => (
            <a key={m.slug} href={`/charge/${m.slug}`} className="px-4 py-2 rounded-full border border-white/15 text-white/80 text-sm hover:border-[#00b14f] hover:text-white">
              {m.brand} {m.model}
            </a>
          ))}
        </div>
      </Band>
      <Band title="More tools">
        <LinkList links={[{ href: "/tools/ev-savings-calculator", label: "EV vs petrol savings calculator" }, { href: "/pricing", label: "How EV charging is priced" }, { href: "/how-to-charge", label: "How to charge at Relux" }]} />
      </Band>
      <CtaBand title="Find a fast charger near you." primary={{ label: "Open the station map", href: "/locations" }} />
    </main>
  );
}
