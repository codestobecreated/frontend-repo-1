import type { Metadata } from "next";
import ZeroHero from "./include/hero";
import ZeroFeatures from "./include/features";
import { SITE_URL } from "@/app/ui/baceurl";

import { topicsFor } from "@/app/ui/pageIndex";

export const metadata: Metadata = {
  title: "Zero Investment EV Charging Station Business | Relux",
  description:
    "Host a Relux DC fast charger on your land, hotel or mall with zero investment. Relux funds, installs and maintains it; you earn a revenue share.",
  keywords: [
    ...topicsFor("/business/zero-investment"),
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
  const zeroSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/business/zero-investment#webpage`,
        "keywords": topicsFor("/business/zero-investment").join(", "),
        "url": `${SITE_URL}/business/zero-investment`,
        "name": "Zero Investment EV Charging Station Business | Relux",
        "description": "Host a Relux DC fast charger on your land, hotel or mall with zero investment. Relux funds, installs and maintains it; you earn a revenue share.",
        "publisher": { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Service",
        "@id": `${SITE_URL}/business/zero-investment#service`,
        "name": "Zero Investment Host Partner Program",
        "provider": { "@id": `${SITE_URL}/#organization` },
        "areaServed": "IN",
        "description": "Host EV fast chargers on your land or commercial property with 0% capital expenditure and earn monthly revenue share.",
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
