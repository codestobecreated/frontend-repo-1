import type { Metadata } from "next";
import ContactHero from "./include/hero";
import ContactForm from "./include/form";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, jsonLdHtml } from "@/app/ui/seo";
import { topicsFor } from "@/app/ui/pageIndex";

export const metadata: Metadata = {
  title: "Contact Relux Electric | Partner & Franchise Support",
  description:
    "Get in touch with Relux Electric. Contact us for franchise opportunities, customer support, or charging station installation inquiries across India.",
  keywords: [
    ...topicsFor("/contact"),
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
      {
        "@type": "ContactPage",
        "@id": `${SITE_URL}/contact#webpage`,
        "keywords": topicsFor("/contact").join(", "),
        "url": `${SITE_URL}/contact`,
        "name": "Contact Relux Electric | Partner & Franchise Support",
        "description": "Get in touch with Relux Electric. Contact us for franchise opportunities, customer support, or charging station installation inquiries across India.",
        "publisher": { "@id": `${SITE_URL}/#organization` },
        "mainEntity": { "@id": `${SITE_URL}/#organization` },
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
