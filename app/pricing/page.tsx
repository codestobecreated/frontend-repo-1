import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { RELUX_TARIFF_PER_KWH } from "@/app/ui/evModels";
import { Band, Cards, CtaBand, Faq, JsonLd, LandingHero, LinkList, Table } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/pricing`;
const TITLE = `EV Charging Price per kWh – How Billing Works | Relux`;
const DESCRIPTION = `How public EV charging is priced in India and at Relux stations: per-kWh billing (indicative ₹${RELUX_TARIFF_PER_KWH}/kWh), what makes up the price, GST, wallet and refunds.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["EV charging price per kWh India", "EV charging cost per unit", "public EV charging tariff Chennai", "GST on EV charging", "Relux charging price", "how much to charge electric car"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};


const FAQS = [
  { q: "How much does EV charging cost per kWh at Relux?", a: "Charging is billed per unit (kWh). Exact price for each charge is shown in the Relux Electric app before you start." },
  { q: "Is GST charged on EV charging?", a: "Yes. Public EV charging is a service taxed at 18% GST, which is included in the price per kWh." },
  { q: "Why is public fast charging costlier than charging at home?", a: "A public DC station pays a commercial EV electricity tariff with fixed demand charges, and its price also covers the charger, site, software, maintenance and 18% GST. Home charging uses your domestic tariff but is much slower." },
  { q: "Am I charged if I stop charging early?", a: "You can stop any time from the app and are billed only for the units used. The session summary shows units, duration and the total amount." },
  { q: "How do I pay and get an invoice?", a: "Pay from your Relux wallet, topped up by UPI, card, net banking or external wallets. Invoices for recharges are in Transaction History in the app." },
  { q: "Can I get a refund of my wallet balance?", a: "Yes — contact support with your registered mobile number and the reason; refunds are typically processed within 3–4 business days after verification. Wallet balance doesn't expire while your account is active." },
];

export default function PricingPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${URL}#webpage`,
        url: URL,
        name: TITLE,
        description: DESCRIPTION,
        publisher: { "@id": ORG_ID },
        mainEntity: {
          "@type": "Service",
          name: "Public EV charging",
          provider: { "@id": ORG_ID },
          offers: {
            "@type": "Offer",
            priceSpecification: { "@type": "UnitPriceSpecification", price: RELUX_TARIFF_PER_KWH, priceCurrency: "INR", unitText: "kWh", valueAddedTaxIncluded: true },
            description: "Indicative tariff; exact price per station is shown in the app.",
          },
        },
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Pricing", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, FAQS),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Charging prices"
        title="How EV charging is"
        highlight="priced & billed"
        intro="You pay per kWh, with the exact rate shown in the app before every charging session."
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Pricing", href: "/pricing" },
        ]}
        cta={{ label: "Find a station", href: "/locations" }}
      />

      <Band title="What a per-kWh charging price includes">
        <Cards
          items={[
            { title: "Electricity", text: "The station's EV electricity tariff. In Tamil Nadu it is time-of-day based, plus a monthly fixed demand charge." },
            { title: "Service charge", text: "Covers the charger, site, software, payments, maintenance and support." },
            { title: "18% GST", text: "Public EV charging is a taxable service; GST is included in the price you see." },
          ]}
        />
      </Band>

      <Band title="How billing works at Relux">
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-zinc-800 font-medium">
          <li className="rounded-2xl border border-black/10 p-5">The price per kWh for each charger is shown in the app before you start.</li>
          <li className="rounded-2xl border border-black/10 p-5">Stop any time — you pay only for the units used.</li>
          <li className="rounded-2xl border border-black/10 p-5">Pay from your wallet; top up by UPI, card, net banking or external wallets.</li>
          <li className="rounded-2xl border border-black/10 p-5">Session summaries and invoices are in the app&apos;s History and Transaction History.</li>
        </ul>
      </Band>

      <Band tone="dark" title="Frequently asked questions">
        <Faq faqs={FAQS} tone="dark" />
      </Band>

      <Band title="Related">
        <LinkList links={[{ href: "/tools/ev-savings-calculator", label: "EV vs petrol cost calculator" }, { href: "/charge", label: "Charging cost by car model" }, { href: "/how-to-charge", label: "How to charge at Relux" }, { href: "/tamil-nadu-ev-policy", label: "Tamil Nadu EV tariff & policy" }]} />
      </Band>

      <CtaBand title="Charge at Relux" text="CCS2 DC fast chargers across Tamil Nadu and South India." primary={{ label: "Open the station map", href: "/locations" }} secondary={{ label: "Get the app", href: "/app" }} />
    </main>
  );
}
