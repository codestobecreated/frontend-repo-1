import type { Metadata } from "next";
import AboutUs from "./include/aboutus";
import WhyChooseUs from "./include/whychoose";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, breadcrumbJsonLd, faqJsonLd, jsonLdHtml } from "@/app/ui/seo";
import { topicsFor } from "@/app/ui/pageIndex";

// Imported directly (not next/dynamic) so their text is in the static HTML instead of a hidden block.
import AboutDeep from "./include/about-deep";
import WhyTxt from "./include/whytxt";
import AboutFAQ from "./include/faq";
import { ABOUT_FAQS } from "./include/faqData";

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
        "keywords": [
          "Reliable EV Charging Company in India",
          "Reliable EV Charging Company in Tamil Nadu",
          "Trusted EV Charging Company in India",
          "Trusted EV Charging Company in Tamil Nadu",
          "Best EV Charging Company in India",
          "Best EV Charging Company in Tamil Nadu",
          "Reliable EV Charging Infrastructure Provider",
          "Profitable EV Charging Business in India",
          "Relux Electric",
          "Relux Electric India",
          "Relux Electric Chennai",
          "About Relux Electric",
          "Relux Electric Company Profile",
          "Who Is Relux Electric",
          "Relux Electric Company Background",
          "EV Charging Network in India",
          "EV Charging Network in Tamil Nadu",
          "EV Charging Infrastructure in India",
          "EV Charging Infrastructure in Tamil Nadu",
          "EV Charging Company in Chennai",
          "EV Charging Network Provider in India",
          "EV Charging Network Provider in Tamil Nadu",
        ].join(", "),
        "url": `${SITE_URL}/about`,
        "name": "About Relux Electric | India's Leading EV Charging Network",
        "description": "Learn about Relux Electric, its company background, EV charging industry experience and role in developing EV charging infrastructure and networks across India.",
        "isPartOf": { "@id": `${SITE_URL}/#website` },
        "about": { "@id": `${SITE_URL}/#organization` },
        "publisher": { "@id": `${SITE_URL}/#organization` },
        "mainEntity": { "@id": `${SITE_URL}/about#about-faq` },
        "speakable": { "@type": "SpeakableSpecification", "cssSelector": ["h1", "#about-faq"] },
      },
      {
        ...faqJsonLd(`${SITE_URL}/about#about-faq`, ABOUT_FAQS),
        "isPartOf": { "@id": `${SITE_URL}/about#webpage` },
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "About", url: `${SITE_URL}/about` },
      ]),
    ],
  };

  return (
    <main
      className="flex min-h-screen flex-col bg-black font-poppins"
      style={{ fontFamily: '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(aboutSchema) }}
      />
      <AboutUs />
      
      <WhyChooseUs />
      <AboutDeep />
      
      <WhyTxt />
      <AboutFAQ />
    </main>
  );
}
