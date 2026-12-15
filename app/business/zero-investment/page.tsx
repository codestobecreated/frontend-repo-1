import type { Metadata } from "next";
import ZeroHero from "./include/hero";
import ZeroFeatures from "./include/features";
import { SITE_URL } from "@/app/ui/baceurl";

import { topicsFor } from "@/app/ui/pageIndex";

const PAGE_URL = `${SITE_URL}/business/zero-investment`;
const PAGE_NAME = "Zero Investment EV Charging Station Business | Relux Electric";
const PAGE_DESCRIPTION =
  "Partner with Relux Electric to set up a zero-investment EV charging station at your location. Generate additional income through a revenue-sharing model with installation, operations and technical support.";
// Search phrases this page targets (also in the WebPage schema below)
const ZERO_INVESTMENT_KEYWORDS = [
  "Zero Investment EV Charging Station",
  "Zero Investment EV Charging Business in India",
  "EV Charging Station Without Investment",
  "EV Charging Business Without Investment",
  "Zero Investment EV Charging Franchise",
  "EV Charging Station Revenue Sharing Model",
  "EV Charging Location Partner",
  "EV Charger Hosting Business",
  "EV Charging Station Business Opportunity",
  "EV Charging Partnership in India",
  "EV Charging Station for Landowners",
  "EV Charging Station for Commercial Properties",
  "EV Charging Station for Highway Locations",
  "Relux Electric Zero Investment Model",
  "Relux Electric Business Partnership",
];

export const metadata: Metadata = {
  title: "Zero Investment EV Charging Station Business | Relux",
  description:
    "Host a Relux DC fast charger on your land, hotel or mall with zero investment. Relux funds, installs and maintains it; you earn a revenue share.",
  keywords: [
    ...topicsFor("/business/zero-investment"),
    ...ZERO_INVESTMENT_KEYWORDS,
    "zero investment EV charging",
    "EV franchise zero cost",
    "partner with Relux Electric",
    "earn from EV charging India",
    "low investment EV business",
  ],
  alternates: {
    canonical: `${SITE_URL}/business/zero-investment`,
  },
  openGraph: {
    title: "Zero Investment EV Charging Station Business | Relux",
    description:
      "Host a Relux DC fast charger on your land, hotel or mall with zero investment. Relux funds, installs and maintains it; you earn a revenue share.",
    url: `${SITE_URL}/business/zero-investment`,
    siteName: "Relux Electric",
  },
};

export default function ZeroInvestmentPage() {
  // Organization (#organization) and WebSite (#website) are declared once, site-wide, in app/layout.tsx with the same
  // @ids, so this page only references them instead of repeating them.
  const zeroSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${PAGE_URL}#webpage`,
        "url": PAGE_URL,
        "name": PAGE_NAME,
        "description": PAGE_DESCRIPTION,
        "isPartOf": { "@id": `${SITE_URL}/#website` },
        "about": { "@id": `${SITE_URL}/#organization` },
        "publisher": { "@id": `${SITE_URL}/#organization` },
        "mainEntity": { "@id": `${PAGE_URL}#service` },
        "keywords": Array.from(new Set([...ZERO_INVESTMENT_KEYWORDS, ...topicsFor("/business/zero-investment")])),
      },
      {
        "@type": "Service",
        "@id": `${PAGE_URL}#service`,
        "name": "Zero Investment EV Charging Station Model",
        "serviceType": "Zero Investment EV Charging Station Partnership",
        "description":
          "Relux Electric offers a zero-investment EV charging station partnership for location owners. Partners can use their available space to generate additional income through a revenue-sharing model, while Relux manages installation, operations and technical support.",
        "provider": { "@id": `${SITE_URL}/#organization` },
        "areaServed": { "@type": "Country", "name": "India" },
        "audience": {
          "@type": "Audience",
          "audienceType": "Landowners, highway property owners, hotels and commercial property owners",
        },
        "offers": {
          "@type": "Offer",
          "name": "Zero Investment EV Charging Station Partnership",
          "description":
            "EV charging station location partnership with no upfront investment cost, based on the applicable revenue-sharing terms.",
        },
      },
    ],
  };

  return (
    <main
      className="bg-black min-h-screen font-poppins"
      style={{ fontFamily: '"Poppins", "Poppins Fallback", var(--font-poppins), sans-serif' }}
    >
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(zeroSchema) }}
      />
      {/* The hero keeps its own small Suspense around the query-string modal, so the page itself renders statically */}
      <ZeroHero />
      <ZeroFeatures />
    </main>
  );
}
