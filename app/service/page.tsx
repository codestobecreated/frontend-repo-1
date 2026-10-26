import type { Metadata } from "next";
import ServicePage from "../business/service/page";
import { SITE_URL } from "@/app/ui/baceurl";

// Same title/description as the canonical page, not the site-wide (Home) default
export const metadata: Metadata = {
  title: "EV Charger Installation & Maintenance in India | Relux",
  description:
    "Explore reliable EV charging solutions for homes, businesses, highways & fleets with fast, scalable EV charging infrastructure tailored to every need.",
  alternates: {
    canonical: `${SITE_URL}/business/service`,
  },
};

export default ServicePage;
