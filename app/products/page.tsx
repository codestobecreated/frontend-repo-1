import type { Metadata } from "next";
import ProductListingPage from "@/app/business/products/page";
import { SITE_URL } from "@/app/ui/baceurl";

// Same title/description as the canonical page, not the site-wide (Home) default
export const metadata: Metadata = {
  // Products are hidden from the site for now: keep the pages reachable but out of search results.
  robots: { index: false, follow: true },
  title: "DC Fast Chargers: LAX 60, SIMHA 120 & 240 | Relux",
  description:
    "Relux dual-gun DC fast chargers – LAX 60 (60 kW), SIMHA 120 (120 kW) and SIMHA 240 (240 kW). Made in India, OCPP 1.6 ready, IP54, IEC compliant.",
  alternates: {
    canonical: `${SITE_URL}/business/products`,
  },
};

export default function Page() {
  return <ProductListingPage />;
}
