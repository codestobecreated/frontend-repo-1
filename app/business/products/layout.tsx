import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL } from "@/app/ui/seo";

export const metadata: Metadata = {
  // Products are hidden from the site for now: keep the pages reachable but out of search results.
  robots: { index: false, follow: true },
  title: "DC Fast Chargers: LAX 60, SIMHA 120 & 240 | Relux",
  description:
    "Relux dual-gun DC fast chargers – LAX 60 (60 kW), SIMHA 120 (120 kW) and SIMHA 240 (240 kW). Made in India, OCPP 1.6 ready, IP54, IEC compliant.",
  keywords: [
    "DC Fast Charger India",
    "60kW DC Charger",
    "120kW DC Fast Charger",
    "240kW DC Fast Charger",
    "Dual Gun DC Charger",
    "Relux Electric LAX 60",
    "SIMHA 120 charger",
    "SIMHA 240 charger",
    "EV Fast Charger specification",
    "OCPP 1.6 EV charger",
    "IP54 EV charger India",
    "IEC 61851 compliant charger",
    "Make in India EV charger",
    "commercial EV charger India",
    "fleet DC fast charger",
  ],
  alternates: {
    canonical: `${SITE_URL}/business/products`,
  },
  openGraph: {
    title: "DC Fast Chargers: LAX 60, SIMHA 120 & 240 | Relux",
    description:
      "Relux dual-gun DC fast chargers – LAX 60 (60 kW), SIMHA 120 (120 kW) and SIMHA 240 (240 kW). Made in India, OCPP 1.6 ready, IP54, IEC compliant.",
    url: `${SITE_URL}/business/products`,
    siteName: "Relux Electric",
    images: [OG_IMAGE_URL],
  },
};

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
