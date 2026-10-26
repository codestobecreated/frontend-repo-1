import type { Metadata } from "next";
import AboutUs from "./include/aboutus";
import WhyChooseUs from "./include/whychoose";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL } from "@/app/ui/seo";
import { topicsFor } from "@/app/ui/pageIndex";

// Imported directly (not next/dynamic) so their text is in the static HTML instead of a hidden block.
import AboutDeep from "./include/about-deep";
import WhyTxt from "./include/whytxt";

export const metadata: Metadata = {
  title: "About Relux Electric | India's Leading EV Charging Network",
  description:
    "Learn about Relux Electric, our mission to build India's top EV charging network, and our commitment to reliable electric vehicle mobility solutions.",
  keywords: [
    ...topicsFor("/about"),
    "about Relux Electric",
    "EV charging network provider",
    "sustainable energy solutions India",
    "Relux EV charging",
  ],
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    title: "About Relux Electric | India's Leading EV Charging Network",
    description:
      "Learn about Relux Electric, our mission to build India's largest EV charging network, and our commitment to sustainable electric vehicle mobility solutions.",
    url: `${SITE_URL}/about`,
    siteName: "Relux Electric",
    images: [OG_IMAGE_URL],
  },
};

export default function About() {
  const aboutSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${SITE_URL}/about#webpage`,
        "keywords": topicsFor("/about").join(", "),
        "url": `${SITE_URL}/about`,
        "name": "About Relux Electric | India's Leading EV Charging Network",
        "description": "Relux Electric began operations in 2009 and entered EV charging in 2012. It is a Chennai-based EV charging station network provider and franchise operator.",
        "publisher": { "@id": `${SITE_URL}/#organization` },
        "mainEntity": { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        "name": "Relux Electric",
        "legalName": "RELUX ELECTRIC PRIVATE LIMITED",
        "url": SITE_URL,
        "foundingDate": "2009",
        "logo": `${SITE_URL}/assets/relux-electric-logo.png`,
        "description": "Relux Electric began operations in 2009 and entered the EV charging space in 2012. It runs an EV charging station network and franchise programme, delivering fast AC/DC chargers across India.",
        "telephone": "+91-9884866993",
        "email": "enquiry@reluxelectric.com",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "No:16/8, PRV Towers, Ground floor, Grand Southern Trunk Rd, Ramapuram, Guindy",
          "addressLocality": "Chennai",
          "addressRegion": "Tamil Nadu",
          "postalCode": "600032",
          "addressCountry": "IN",
        },
        "sameAs": [
          "https://www.facebook.com/reluxelectric",
          "https://www.instagram.com/reluxelectric/",
          "https://www.linkedin.com/company/reluxelectric/",
          "https://www.youtube.com/@reluxelectric7550",
          "https://x.com/reluxelectric",
        ],
        "knowsAbout": [
          "Electric Vehicle Charging Stations",
          "Fast & High-Speed AC/DC Chargers",
          "EV Franchise Opportunities in India",
          "Range Anxiety Relief for EV Owners",
          "OCPP 1.6 Protocol",
          "Zero Investment Partnership Programs",
          "State Agency Infrastructure Deployments (TNGECL, GCC Chennai)",
          "Clean Energy and E-Mobility",
        ],
      },
    ],
  };

  return (
    <main
      className="flex min-h-screen flex-col bg-black font-poppins"
      style={{ fontFamily: '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
      />
      <AboutUs />
      
      <WhyChooseUs />
      <AboutDeep />
      
      <WhyTxt />
    </main>
  );
}
