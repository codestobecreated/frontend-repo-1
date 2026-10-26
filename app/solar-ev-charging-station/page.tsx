import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { Band, Cards, CtaBand, Faq, JsonLd, LandingHero, LinkList, Table } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/solar-ev-charging-station`;
const TITLE = "Solar EV Charging Station – Rooftop & BESS | Relux";
const DESCRIPTION =
  "Solar EV charging for homes, offices, malls and fleet depots: rooftop and carport solar, battery storage (BESS), Tamil Nadu net metering and sizing.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["solar EV charging station", "solar carport EV charging", "solar EV charger India", "rooftop solar EV charging Tamil Nadu", "solar BESS EV charging", "net metering EV charging"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};

// Planning yield used for the sizing table — an assumption, stated on the page; real output varies by site and season.
const KWH_PER_KWP_DAY = 4;

const FAQS = [
  { q: "Can an EV charging station run on solar power?", a: "Yes. Solar panels on the roof, a carport canopy or the ground supply daytime power to the chargers; the grid (and optionally a battery storage system) covers nights and cloudy days. Relux designs and installs solar arrays, carports and BESS alongside AC and DC chargers." },
  { q: "How much solar do I need for EV charging?", a: `Divide your daily charging energy by the solar yield. Assuming about ${KWH_PER_KWP_DAY} kWh per kWp per day, 100 kWh of daily charging needs roughly 25 kWp of panels. Real output varies with location, tilt, shading and season.` },
  { q: "Is solar worth it for a fast-charging station in Tamil Nadu?", a: "Solar lowers the energy part of the cost during the day. Tamil Nadu's EV charging tariff is already cheapest in solar hours (about ₹6.50/kWh, 9 AM–4 PM), so pairing solar with daytime charging and a BESS for evening peaks works best for high-use sites." },
  { q: "Does PM Surya Ghar subsidy cover EV charging stations?", a: "No. PM Surya Ghar is for residential consumers (and housing societies for common facilities), with subsidy up to 3 kW. Commercial charging stations and businesses are not covered." },
  { q: "Can I export excess solar power to the grid?", a: "Grid-connected solar in Tamil Nadu is governed by TNERC's solar regulations; net metering lets you export surplus solar for credits where your consumer category allows it. Relux integrates net metering in its solar EV charging designs." },
];

export default function SolarEvChargingPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${URL}#service`,
        name: "Solar EV charging installation",
        serviceType: "Solar-powered EV charging stations with battery storage",
        description: DESCRIPTION,
        provider: { "@id": ORG_ID },
        areaServed: { "@type": "Country", name: "India" },
        url: URL,
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Business", url: `${SITE_URL}/business` },
        { name: "Solar EV charging", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, FAQS),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Solar + EV charging"
        title="Solar-powered"
        highlight="EV charging stations"
        intro="Rooftop, carport or ground-mounted solar with battery storage, built around AC and DC chargers — for homes, offices, hospitals, malls, factories and fleet depots."
        image="/franchise/Super Hub.webp"
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Business", href: "/business" },
          { name: "Solar EV charging", href: "/solar-ev-charging-station" },
        ]}
        cta={{ label: "Talk to Relux", href: "/contact" }}
      />

      <Band title="Solar EV charging options">
        <Cards
          items={[
            { title: "Home: rooftop solar + AC charger", text: "Pair a home AC charger with rooftop panels for villas, apartments and gated communities, with load safety built in." },
            { title: "Carports & canopies", text: "Solar carports over parking bays shade vehicles, generate daytime power and offset charging costs — including heavy-vehicle bays at fleet depots." },
            { title: "Industrial: solar + BESS", text: "Captive EV charging with solar and Battery Energy Storage Systems for hospitals, IT offices, malls and factories that cannot afford downtime." },
          ]}
        />
      </Band>

      <Band tone="dark" title="Rough solar sizing" lead={`Planning assumption: about ${KWH_PER_KWP_DAY} kWh per kWp per day. Your site survey sets the real figure.`}>
        <div className="bg-white rounded-3xl p-2">
          <Table
            head={["Daily charging energy", "Example", "Solar needed (approx.)"]}
            rows={[
              ["20 kWh", "Home: about one 40 kWh car topped up 50%", `${Math.round(20 / KWH_PER_KWP_DAY)} kWp`],
              ["100 kWh", "Office or hotel: 4–5 cars a day", `${Math.round(100 / KWH_PER_KWP_DAY)} kWp`],
              ["500 kWh", "Busy highway or fleet hub", `${Math.round(500 / KWH_PER_KWP_DAY)} kWp (plus grid / BESS)`],
            ]}
          />
        </div>
      </Band>

      <Band title="Why solar suits Tamil Nadu charging sites">
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-zinc-800 font-medium">
          <li className="rounded-2xl border border-black/10 p-5">Strong sunshine for most of the year in Tamil Nadu.</li>
          <li className="rounded-2xl border border-black/10 p-5">EV charging tariffs are time-of-day based and cheapest in solar hours — solar plus daytime charging lowers energy cost further.</li>
          <li className="rounded-2xl border border-black/10 p-5">A BESS stores midday solar for evening peak hours, when grid tariffs are highest.</li>
          <li className="rounded-2xl border border-black/10 p-5">Net metering, where your category allows it, turns surplus solar into grid credits.</li>
        </ul>
      </Band>

      <Band tone="dark" title="Frequently asked questions">
        <Faq faqs={FAQS} tone="dark" />
      </Band>

      <Band title="Related">
        <LinkList links={[{ href: "/business/service", label: "EV charging services" }, { href: "/business/fleet-charging", label: "Fleet depot charging" }, { href: "/tamil-nadu-ev-policy", label: "Tamil Nadu EV tariff & policy" }, { href: "/ev-charging-station-cost", label: "Station cost guide" }]} />
      </Band>

      <CtaBand title="Plan a solar charging site" text="Relux surveys your roof or parking, sizes solar, storage and chargers, and installs end to end." primary={{ label: "Contact Relux", href: "/contact" }} secondary={{ label: "Call +91-9884866993", href: "tel:+919884866993" }} />
    </main>
  );
}
