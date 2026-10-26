import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { Band, Cards, CtaBand, Faq, JsonLd, LandingHero, LinkList, Table } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/impact`;
const UPDATED = "2026-10-23";
const TITLE = "How Much CO₂ Does an EV Save in India? | Relux";
const DESCRIPTION =
  "EV vs petrol CO₂ in India using the CEA grid factor (0.710 kg/kWh): about 109 g CO₂/km for an EV vs 153 g/km for a petrol car. Method and sources.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["how much CO2 does an EV save in India", "EV vs petrol emissions India", "EV CO2 per km India", "grid emission factor India CEA", "is EV really green in India", "EV charging carbon savings"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric", type: "article" },
};

// Emission factors and assumptions — every number on this page is derived from these constants.
const GRID_KG_PER_KWH = 0.71; // CEA CO2 Baseline Database v21.0, weighted average, FY 2024-25 (0.710 tCO2/MWh)
const PETROL_KG_PER_LITRE = 2.3; // IPCC default for motor gasoline combustion (India transport default: 2.232)
const EV_KM_PER_KWH = 6.5; // conservative real-world average for Indian EVs (Autocar India tests range ~5.4–8.4)
const PETROL_KM_PER_LITRE = 15; // typical petrol car

const SOURCES = [
  { label: "CEA CO₂ Baseline Database for the Indian Power Sector, Version 21.0 (Central Electricity Authority, Government of India)", href: "https://cea.nic.in/wp-content/uploads/baseline/2025/12/User_Guide_V_21.0.pdf" },
  { label: "IPCC 2006 Guidelines for National Greenhouse Gas Inventories, Vol. 2 (Energy), mobile combustion defaults", href: "https://www.ipcc-nggip.iges.or.jp/public/2006gl/vol2.html" },
  { label: "Real-world EV range tests (Autocar India)", href: "https://www.autocarindia.com/auto-features/real-world-ev-range-tested-of-top-ev-cars-in-india-434105" },
];

function impact(kwh: number) {
  const km = kwh * EV_KM_PER_KWH;
  const litres = km / PETROL_KM_PER_LITRE;
  const petrolKg = litres * PETROL_KG_PER_LITRE;
  const gridKg = kwh * GRID_KG_PER_KWH;
  return { km, litres, petrolKg, gridKg, netKg: petrolKg - gridKg };
}

const n = (x: number) => Math.round(x).toLocaleString("en-IN");
const tonnes = (kg: number) => `${(kg / 1000).toLocaleString("en-IN", { maximumFractionDigits: 1 })} t`;

const PETROL_G_PER_KM = (PETROL_KG_PER_LITRE / PETROL_KM_PER_LITRE) * 1000;
const EV_G_PER_KM = (GRID_KG_PER_KWH / EV_KM_PER_KWH) * 1000;
const SAVING_PCT = Math.round((1 - EV_G_PER_KM / PETROL_G_PER_KM) * 100);
const PER_KWH = impact(1);

// Illustrative charging volumes: a single car, a busy station, a network.
const EXAMPLES = [
  { label: "One car, a year (2,000 kWh ≈ 13,000 km)", kwh: 2000 },
  { label: "A busy 60 kW station, a month (10,000 kWh)", kwh: 10000 },
  { label: "A charging network, a month (1,00,000 kWh)", kwh: 100000 },
];

const FAQS = [
  {
    q: "How much CO₂ does an electric car save in India?",
    a: `On India's current grid, an EV at ${EV_KM_PER_KWH} km/kWh is responsible for about ${Math.round(EV_G_PER_KM)} g CO₂ per km from electricity generation (CEA factor ${GRID_KG_PER_KWH} kg/kWh), versus about ${Math.round(PETROL_G_PER_KM)} g per km for a ${PETROL_KM_PER_LITRE} km/L petrol car — roughly ${SAVING_PCT}% less per km today.`,
  },
  {
    q: "Are electric cars really greener in India when the grid uses coal?",
    a: `Yes, but by less than often claimed. Even after counting the CO₂ from coal-heavy grid electricity, an EV emits about ${SAVING_PCT}% less CO₂ per km than a typical petrol car. The gap widens every year as India adds renewables, and charging from solar removes most of the remaining emissions.`,
  },
  {
    q: "How much CO₂ is saved per kWh of EV charging?",
    a: `Each kWh drives an EV about ${EV_KM_PER_KWH} km, replacing about ${PER_KWH.litres.toFixed(2)} litres of petrol (${PER_KWH.petrolKg.toFixed(2)} kg CO₂). Generating that kWh emits ${GRID_KG_PER_KWH} kg CO₂, so the net saving is about ${PER_KWH.netKg.toFixed(2)} kg CO₂ per kWh.`,
  },
  {
    q: "What is India's grid emission factor?",
    a: `The Central Electricity Authority's CO₂ Baseline Database (Version 21.0) gives a weighted average of 0.710 tonnes CO₂ per MWh — ${GRID_KG_PER_KWH} kg per kWh — for FY 2024-25.`,
  },
  {
    q: "How can I make my EV charging cleaner?",
    a: "Charge during solar hours, use chargers powered by rooftop or carport solar, and prefer AC charging at home or work for daily driving. Solar-powered charging stations cut the grid share of each kWh.",
  },
];

export default function ImpactPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${URL}#article`,
        mainEntityOfPage: URL,
        headline: "How much CO₂ does an electric car save in India?",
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
        { name: "EV CO₂ savings", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, FAQS),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="EV & the environment · updated October 2026"
        title="How much CO₂ does an EV"
        highlight="save in India?"
        intro={`About ${SAVING_PCT}% less CO₂ per km than a petrol car on today's grid — calculated honestly, after subtracting the emissions from generating the electricity.`}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "EV CO₂ savings", href: "/impact" },
        ]}
      />

      <Band title="Per kilometre, today">
        <Cards
          items={[
            { title: `Petrol car: ~${Math.round(PETROL_G_PER_KM)} g CO₂/km`, text: `${PETROL_KG_PER_LITRE} kg CO₂ per litre ÷ ${PETROL_KM_PER_LITRE} km per litre.` },
            { title: `EV on India's grid: ~${Math.round(EV_G_PER_KM)} g CO₂/km`, text: `${GRID_KG_PER_KWH} kg CO₂ per kWh (CEA) ÷ ${EV_KM_PER_KWH} km per kWh.` },
            { title: `Saving: ~${SAVING_PCT}% per km`, text: "Rises every year as the grid adds renewables — and far higher when you charge from solar." },
          ]}
        />
      </Band>

      <Band tone="dark" title="What that adds up to" lead="Net CO₂ avoided for typical charging volumes, using the factors below.">
        <div className="bg-white rounded-3xl p-2">
          <Table
            head={["Example", "Energy", "EV km enabled", "Petrol replaced", "Petrol CO₂", "Grid CO₂", "Net CO₂ avoided"]}
            rows={EXAMPLES.map((e) => {
              const r = impact(e.kwh);
              return [e.label, `${n(e.kwh)} kWh`, n(r.km), `${n(r.litres)} L`, tonnes(r.petrolKg), tonnes(r.gridKg), tonnes(r.netKg)];
            })}
          />
        </div>
      </Band>

      <Band title="How the numbers are calculated">
        <Table
          head={["Step", "Formula", "Value used"]}
          rows={[
            ["1. Distance enabled", "kWh × EV efficiency", `${EV_KM_PER_KWH} km per kWh (conservative real-world average)`],
            ["2. Petrol replaced", "Distance ÷ petrol car mileage", `${PETROL_KM_PER_LITRE} km per litre`],
            ["3. Petrol CO₂ avoided", "Litres × petrol emission factor", `${PETROL_KG_PER_LITRE} kg CO₂ per litre (IPCC default)`],
            ["4. Grid CO₂ from charging", "kWh × grid emission factor", `${GRID_KG_PER_KWH} kg CO₂ per kWh (CEA, FY 2024-25)`],
            ["5. Net CO₂ avoided", "Step 3 − Step 4", `≈ ${PER_KWH.netKg.toFixed(2)} kg CO₂ per kWh`],
          ]}
        />
      </Band>

      <Band tone="dark" title="Frequently asked questions">
        <Faq faqs={FAQS} tone="dark" />
      </Band>

      <Band title="Sources">
        <ul className="space-y-2 text-sm">
          {SOURCES.map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-[#00964a] font-bold hover:underline">{s.label}</a>
            </li>
          ))}
        </ul>
        <p className="text-xs text-zinc-500 mt-4">Estimates for information; real savings depend on each car&apos;s efficiency, the petrol car it replaces and the electricity mix when charging.</p>
        <div className="mt-10">
          <LinkList links={[{ href: "/solar-ev-charging-station", label: "Solar EV charging" }, { href: "/tools/ev-savings-calculator", label: "EV vs petrol cost calculator" }, { href: "/charge", label: "Charging by car model" }]} />
        </div>
      </Band>

      <CtaBand title="Charge cleaner" text="Find a Relux station — or host a solar-powered one at your site." primary={{ label: "Open the station map", href: "/locations" }} secondary={{ label: "Host a charger", href: "/host" }} />
    </main>
  );
}
