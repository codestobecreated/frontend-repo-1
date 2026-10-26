import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { loadGeoStations, maxKw } from "@/app/ui/geo";
import { Band, Cards, CtaBand, Faq, JsonLd, LandingHero, LinkList, StatRow, Table } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/business/fleet-charging`;
const TITLE = "Fleet EV Charging for Cabs, Buses & Trucks | Relux Electric";
const DESCRIPTION =
  "EV charging for fleets: 30 kW DC for depots, 120–240 kW hubs for e-buses and trucks, overnight scheduling, fleet software and 24/7 Relux support.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["fleet EV charging", "EV charging for cab fleets", "electric bus charging", "depot charging India", "electric truck charging Tamil Nadu", "commercial vehicle fast charging", "logistics EV charging"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};

export default async function FleetChargingPage() {
  const stations = await loadGeoStations();
  const kw = maxKw(stations);

  const faqs = [
    {
      q: "Can electric buses and trucks charge at Relux stations?",
      a: "Yes. Cars, buses, trucks and mini trucks can charge at Relux stations, depending on the station's capacity. Higher-capacity hubs (240 kW and above) bring large-vehicle charging under an hour, compared with several hours at lower capacity.",
    },
    {
      q: "Why does a bus or truck take longer to charge than a car?",
      a: "Bigger vehicles have bigger batteries, so they take longer to charge than cars even at the same charger. For a mini truck, 120 kW and above cuts a charge from about 45 minutes to under 30 minutes.",
    },
    {
      q: "Do you install charging at our own depot?",
      a: "Yes. Relux designs and installs depot charging for logistics parks, bus depots and cab fleets — from 30 kW DC chargers for depots and residential compounds to 240 kW+ hubs for heavy-duty vehicles — with scheduled overnight charging managed through fleet software.",
    },
    {
      q: "How do fleet operators pay and track charging?",
      a: "Drivers can use RFID cards or AutoCharge on the Relux network, with UPI, cards, net banking or wallet payments; fleet managers get central visibility of charging sessions and timing across depots.",
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${URL}#service`,
        name: "Fleet EV charging",
        serviceType: "EV fleet and depot charging",
        description: DESCRIPTION,
        provider: { "@id": ORG_ID },
        areaServed: { "@type": "Country", name: "India" },
        url: URL,
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Business", url: `${SITE_URL}/business` },
        { name: "Fleet charging", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, faqs),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Fleet & commercial EV charging"
        title="EV Charging for"
        highlight="Cab, Bus & Truck Fleets"
        intro="Depot charging, highway fast-charging and overnight scheduling for logistics parks, bus depots, freight corridors and cab aggregators — EV charging for high-utilisation vehicles that can't afford downtime."
        image="/franchise/Super Hub.webp"
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Business", href: "/business" },
          { name: "Fleet charging", href: "/business/fleet-charging" },
        ]}
        cta={{ label: "Talk to the fleet team", href: "/contact" }}
      />

      <Band title="Built for commercial fleets">
        <StatRow
          stats={[
            { value: String(stations.length), label: "Network stations for en-route charging" },
            { value: kw ? `${kw} kW` : "DC", label: "Fastest charger on the network" },
            { value: "240 kW+", label: "Heavy-duty hub capacity" },
            { value: "24/7", label: "Monitoring & support" },
          ]}
        />
      </Band>

      <Band tone="dark" title="Fleet charging solutions">
        <Cards
          tone="dark"
          items={[
            { title: "Depot charging", text: "30 kW DC chargers for depots and residential compounds where vehicles park overnight, sized to your fleet's daily kilometres." },
            { title: "Heavy-duty hubs for buses & trucks", text: "High-power stations rated 240 kW and above for e-buses, electric trucks and freight vehicles at logistics parks, bus depots and freight corridors." },
            { title: "Scheduled overnight charging", text: "Fleet management software automates overnight charging schedules so every vehicle is ready for deployment each morning, with central visibility across depots." },
          ]}
        />
      </Band>

      <Band title="Which charger for which vehicle?" lead="Here's what Relux typically recommends for your fleet. The values given here are estimates — actual charging time may depend on battery size and state of charge.">
        <Table
          head={["Vehicle", "Recommended charger capacity", "Expected charging time"]}
          rows={[
            ["Cabs & passenger cars", "60–120 kW DC", "80% in about 20–60 minutes on DC fast charging"],
            ["Mini trucks & LCVs", "120 kW and above", "Charging time drops from about 45 minutes to under 30 minutes as capacity increases"],
            ["E-buses & trucks", "240 kW Super Hub / 360 kW Mega Hub", "Under an hour, compared with several hours at lower capacity"],
          ]}
        />
      </Band>

      <Band tone="dark" title="Frequently asked questions">
        <Faq faqs={faqs} tone="dark" />
      </Band>

      <Band title="Explore related services">
        <LinkList
          links={[
            { href: "/business/fleet-charging/electric-bus", label: "Electric bus depot charging", text: "240 kW+ depots for STUs and operators" },
            { href: "/business/fleet-charging/cab-fleets", label: "Cab & ride-hailing fleets", text: "Fast DC top-ups, RFID and AutoCharge" },
            { href: "/business/fleet-charging/logistics-trucks", label: "Logistics, delivery & trucks", text: "120 kW+ for LCVs, 240 kW+ for trucks" },
            { href: "/highway-ev-charging", label: "Highway charging corridors", text: "En-route charging at toll plazas" },
            { href: "/business/service", label: "Turnkey EV charging services" },
            { href: "/business/caas", label: "Charger as a Service", text: "Lease chargers for your depot" },
          ]}
        />
      </Band>

      <CtaBand
        title="Electrifying a fleet?"
        text="Tell us your vehicle type, routes, and depots — we'll help find the charging setup best for you."
        primary={{ label: "Contact Relux", href: "/contact" }}
        secondary={{ label: "Call +91-9884866993", href: "tel:+919884866993" }}
      />
    </main>
  );
}
