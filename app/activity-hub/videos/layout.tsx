import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL } from "@/app/ui/seo";
import { topicsFor } from "@/app/ui/pageIndex";

export const metadata: Metadata = {
  title: "EV Charging Videos & Demos | Relux Electric",
  description:
    "Watch Relux Electric's corporate videos, EV charging station demos, site tours, and hyper-charging demonstrations. Explore our growing EV network through video.",
  keywords: [
    ...topicsFor("/activity-hub/videos"),
    "Relux Electric videos",
    "EV charging demo video",
    "EV station tour India",
    "electric vehicle video",
    "Relux corporate video",
  ],
  alternates: {
    canonical: `${SITE_URL}/activity-hub/videos`,
  },
  openGraph: {
    title: "EV Charging Videos & Demos | Relux Electric",
    description:
      "Watch Relux Electric's corporate videos, EV charging station demos, site tours, and hyper-charging demonstrations.",
    url: `${SITE_URL}/activity-hub/videos`,
    siteName: "Relux Electric",
    images: [OG_IMAGE_URL],
  },
};

export default function VideosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
