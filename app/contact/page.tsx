import type { Metadata } from "next";
import ContactHero from "./include/hero";
import ContactForm from "./include/form";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, WEBSITE_ID, breadcrumbJsonLd, faqJsonLd, jsonLdHtml } from "@/app/ui/seo";
import { CONTACT_FAQS } from "./include/faqs";
import { topicsFor } from "@/app/ui/pageIndex";

const PAGE_URL = `${SITE_URL}/contact`;
// Search phrases this page targets (also in the ContactPage schema below)
const CONTACT_KEYWORDS = [
  "Contact Relux Electric",
  "Relux Electric Contact Number",
  "Relux Electric Chennai Contact",
  "EV Charging Company Contact in India",
  "EV Charging Company in Chennai",
  "EV Charging Infrastructure Support",
  "EV Charger Installation Support",
  "EV Charging Station Franchise Enquiry",
  "EV Charging Business Enquiry",
  "EV Charging Technical Support",
  "EV Charging Network Provider in India",
  "EV Charging Solutions in Tamil Nadu",
  "EV Charging Business Partnership",
];

export const metadata: Metadata = {
  title: "Contact Relux Electric | Partner & Franchise Support",
  description:
    "Get in touch with Relux Electric. Contact us for franchise opportunities, customer support, or charging station installation inquiries across India.",
  keywords: [
    ...topicsFor("/contact"),
    ...CONTACT_KEYWORDS,
    "contact Relux Electric",
    "EV charging support",
    "install EV charger India",
    "Relux franchise inquiry",
  ],
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    title: "Contact Relux Electric | Partner & Franchise Support",
    description:
      "Get in touch with Relux Electric. Contact us for franchise opportunities, customer support, or charging station installation inquiries across India.",
    url: `${SITE_URL}/contact`,
    siteName: "Relux Electric",
    images: [OG_IMAGE_URL],
  },
};

export default function ContactPage() {
  const contactSchema = {
    "@context": "https://schema.org",
    "@graph": [
      // Organization (#organization) and WebSite (#website) are declared once, site-wide, in app/layout.tsx (with the
      // address and contactPoint), so this page only references them.
      {
        "@type": "ContactPage",
        "@id": `${PAGE_URL}#webpage`,
        "url": PAGE_URL,
        "name": "Contact Relux Electric | EV Charging Solutions in India",
        "description":
          "Contact Relux Electric for EV charging infrastructure, charger installation, franchise opportunities, technical support and business partnerships across India.",
        "isPartOf": { "@id": WEBSITE_ID },
        "about": { "@id": ORG_ID },
        "publisher": { "@id": ORG_ID },
        "mainEntity": { "@id": ORG_ID },
        "keywords": Array.from(new Set([...CONTACT_KEYWORDS, ...topicsFor("/contact")])),
      },
      {
        "@type": "LocalBusiness",
        "@id": `${SITE_URL}/contact#hq`,
        "name": "Relux Electric – Head Office, Chennai",
        "parentOrganization": { "@id": ORG_ID },
        "url": `${SITE_URL}/contact`,
        "telephone": "+91-9884866993",
        "email": "enquiry@reluxelectric.com",
        "image": OG_IMAGE_URL,
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "No:16/8, PRV Towers, Ground floor, Grand Southern Trunk Rd, Ramapuram, Guindy",
          "addressLocality": "Chennai",
          "addressRegion": "Tamil Nadu",
          "postalCode": "600032",
          "addressCountry": "IN",
        },
        "hasMap": "https://www.google.com/maps/search/?api=1&query=Relux+Electric+PRV+Towers+Ramapuram+Guindy+Chennai",
        "areaServed": "IN",
        // Office hours as shown on the page (Mon-Sat, 9:00 AM - 6:00 PM). Opening hours belong on the place, not the page.
        "openingHoursSpecification": {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          "opens": "09:00",
          "closes": "18:00",
        },
      },
      {
        ...faqJsonLd(
          `${PAGE_URL}#contact-faq`,
          CONTACT_FAQS.map((f) => ({ q: f.question, a: f.answer })),
        ),
        "isPartOf": { "@id": `${PAGE_URL}#webpage` },
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Contact", url: `${SITE_URL}/contact` },
      ]),
    ],
  };

  return (
    <main className="bg-black min-h-screen">
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(contactSchema) }}
      />
      <ContactHero />
      {/* No Suspense: the form reads ?subject= on mount, so it renders fully in the static HTML */}
      <ContactForm />
    </main>
  );
}
