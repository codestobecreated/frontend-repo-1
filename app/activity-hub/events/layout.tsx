import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL } from "@/app/ui/seo";

export const metadata: Metadata = {
  title: "EV Charging Events & Launches | Relux Electric",
  description:
    "Station launches, partner meets and EV charging events from Relux Electric across India, with photo galleries.",
  alternates: {
    // The page only redirects to /activity-hub client-side; point search engines there.
    canonical: `${SITE_URL}/activity-hub`,
  },
  openGraph: {
    title: "EV Charging Events & Launches | Relux Electric",
    description:
      "Station launches, partner meets and EV charging events from Relux Electric across India, with photo galleries.",
    url: `${SITE_URL}/activity-hub/events`,
    siteName: "Relux Electric",
    images: [OG_IMAGE_URL],
  },
};

export default function EventsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
