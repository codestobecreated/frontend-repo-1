import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { DEFAULT_MODELS } from "@/app/business/franchise/include/franchiseModelsData";
import { Band, CtaBand, Faq, JsonLd, LandingHero, LinkList, Table } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/business/compare`;
const TITLE = "Franchise vs CaaS vs Zero Investment EV Charging | Relux";
const DESCRIPTION =
  "Compare Relux EV charging business models: franchise from ₹10 lakh, refundable franchise, Charger as a Service and zero investment – who invests and earns.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["EV charging franchise vs zero investment", "EV charging business models India", "charger as a service vs franchise", "best EV charging business model", "affordable EV charging business", "profitable EV charging business"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};

const MODELS = [
  { name: "Franchise", href: "/business/franchise" },
  { name: "Refundable franchise", href: "/business/refundable-franchise" },
  { name: "Charger as a Service", href: "/business/caas" },
  { name: "Zero Investment", href: "/business/zero-investment" },
];

export default function ComparePage() {
  const from = DEFAULT_MODELS[0].price;
  const rows = [
    ["Upfront investment", `From ${from} (60 kW) to ${DEFAULT_MODELS[2].price} (240 kW)`, "Franchise investment on eligible plans, part protected under performance-linked conditions", "Site and power connection; charger on lease", "None — Relux funds the station"],
    ["Who owns the station", "You", "You, with a valuation-based buyback option", "Ownership transfers to you at the end of the lease", "Relux (100%)"],
    ["Who maintains it", "Relux for the first 2 years (warranty & maintenance)", "Relux for the first 2 years", "Relux (charger, software, support)", "Relux"],
    ["Your income", "Charging revenue", "Charging revenue + up to ₹10,000/month support + ₹5/unit above 4,000 units (plan terms)", "You keep the charging revenue", "Revenue share from every session"],
    ["Space needed", `${DEFAULT_MODELS[0].space} (60 kW) – ${DEFAULT_MODELS[2].space} (240 kW)`, "As per model", "Your site", "Your land, hotel, mall or highway frontage"],
    ["Best for", "Investors who want full ownership and upside", "First-time investors who want a defined exit", "Businesses that want their own charger without the full capex", "Landowners and businesses with high-footfall space"],
  ];

  const faqs = [
    {
      q: "Which EV charging business model is best?",
      a: `It depends on capital and risk appetite. The franchise (from ${from}) gives full ownership and upside; the refundable franchise adds performance-linked protection and an exit; Charger as a Service avoids buying the charger outright; Zero Investment needs only space and pays a revenue share.`,
    },
    {
      q: "What is the most affordable way to start an EV charging business?",
      a: "Zero Investment hosting needs no capital — you provide space and earn a revenue share. Charger as a Service is next, since you only prepare the site and power while leasing the charger.",
    },
    {
      q: "Franchise vs Zero Investment — what's the difference?",
      a: "With a franchise you invest and own the station. With Zero Investment, Relux funds and owns it and you just provide the land.",
    },
  ];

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
        hasPart: MODELS.map((m) => ({ "@type": "WebPage", name: m.name, url: `${SITE_URL}${m.href}` })),
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Business", url: `${SITE_URL}/business` },
        { name: "Compare models", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, faqs),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="EV charging business models"
        title="Franchise vs CaaS vs"
        highlight="Zero Investment"
        intro="Ways to build an EV charging business with Relux Electric — compared on investment, ownership, maintenance and income."
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Business", href: "/business" },
          { name: "Compare models", href: "/business/compare" },
        ]}
      />

      <Band title="Side-by-side comparison" lead="Plan-specific terms (refundable support, buyback) apply as per your dealership agreement.">
        <Table head={["", ...MODELS.map((m) => m.name)]} rows={rows} />
      </Band>

      <Band tone="dark" title="Frequently asked questions">
        <Faq faqs={faqs} tone="dark" />
      </Band>

      <Band title="Explore more about our business models">
        <LinkList links={[...MODELS.map((m) => ({ href: m.href, label: m.name })), { href: "/ev-charging-station-cost", label: "EV charging station cost guide" }, { href: "/business/fleet-charging", label: "Fleet charging" }]} />
      </Band>

      <CtaBand
        title="Not sure which model fits?"
        text="Share your location and budget — the Relux team will recommend a model after a site assessment."
        primary={{ label: "Contact Relux", href: "/contact" }}
        secondary={{ label: "Call +91-9884866993", href: "tel:+919884866993" }}
      />
    </main>
  );
}
