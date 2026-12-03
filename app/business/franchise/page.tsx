import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import HeroSection from "./include/HeroSection";
import EvRevolutionSection from "./include/EvRevolutionSection";
import ValuePropsSection from "./include/ValuePropsSection";
import HowItWorksSection from "./include/HowItWorksSection";
import FranchiseModels from "./include/franchisemodel";
import WhatAreYouInvestingIn from "./include/WhatAreYouInvestingIn";
import FranchiseTerms from "./include/FranchiseTerms";
import ChargingTimesSection from "./include/ChargingTimesSection";
import PaybackAndRoiSection from "./include/PaybackAndRoiSection";
import HowFranchiseWorksSection from "./include/HowFranchiseWorksSection";
import RequirementsSection from "./include/RequirementsSection";
import FranchiseFaqSection from "./include/FranchiseFaqSection";
import FranchiseCtaSection from "./include/FranchiseCtaSection";
import WhyPartnerSection from "./include/WhyPartnerSection";
import TechnologySection from "./include/TechnologySection";
import SuitablePartnerSection from "./include/SuitablePartnerSection";
import { DEFAULT_MODELS } from "./include/franchiseModelsData";
import { breadcrumbJsonLd, faqJsonLd, jsonLdHtml } from "@/app/ui/seo";
import { FAQS_DATA } from "./include/faqData";
import { topicsFor } from "@/app/ui/pageIndex";

// "₹ 10 Lakhs" / "₹ 1 Crore" -> rupees
const priceInRupees = (price: string) => {
  const n = parseFloat(price.replace(/[^\d.]/g, ""));
  return /crore/i.test(price) ? n * 1e7 : /lakh/i.test(price) ? n * 1e5 : n;
};

export const metadata: Metadata = {
  title: "EV Charging Station Franchise from ₹10 Lakh | Relux",
  description:
    "Own a Relux EV charging franchise: 60 kW for ₹10 lakh, 120 kW ₹20 lakh, 240 kW Super Hub ₹1 crore. ARAI-certified chargers and 3–5 year payback.",
  keywords: [
    ...topicsFor("/business/franchise"),
    "EV franchise cost India",
    "best EV charging franchise",
    "EV charging station franchise cost in India",
    "electric car charging business",
    "Relux Electric franchise partner",
    "DC fast charger franchise",
  ],
  alternates: {
    canonical: `${SITE_URL}/business/franchise`,
  },
  openGraph: {
    title: "EV Charging Station Franchise from ₹10 Lakh | Relux",
    description:
      "Own a Relux EV charging franchise: 60 kW for ₹10 lakh, 120 kW ₹20 lakh, 240 kW Super Hub ₹1 crore. ARAI-certified chargers and 3–5 year payback.",
    url: `${SITE_URL}/business/franchise`,
    siteName: "Relux Electric",
  },
};

export default function FranchisePage() {
  const pageSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/business/franchise#webpage`,
        "keywords": [
          "EV Charging Station Franchise in India",
          "EV Charging Station Franchise in Tamil Nadu",
          "EV Charging Station on EMI",
          "EV Charging Franchise Cost",
          "EV Charging Business in India",
          "EV Charging Franchise ROI",
          "EV Franchise in Chennai",
          "Relux Electric Franchise",
          "Good EV Charging Station Franchise in Tamil Nadu",
          "Good EV Charging Station Franchise in India",
          "Best EV Charging Station Franchise in Tamil Nadu",
          "Best EV Charging Station Franchise in India",
          "Profitable EV Charging Station in India",
          "Franchise Buyback Option in Tamil Nadu and India",
          "Franchise EMI Option in India and Tamil Nadu",
        ].join(", "),
        "url": `${SITE_URL}/business/franchise`,
        "name": "EV Charging Station Franchise in India | Relux Electric",
        "description": "Explore Relux Electric EV charging station franchise opportunities in India and Tamil Nadu, including investment plans, EMI options, franchise costs, ROI and buyback options.",
        "isPartOf": { "@id": `${SITE_URL}/#website` },
        "about": { "@id": `${SITE_URL}/#organization` },
        "publisher": { "@id": `${SITE_URL}/#organization` },
        "mainEntity": { "@id": `${SITE_URL}/business/franchise#franchise-faq` },
      },
      {
        ...faqJsonLd(
          `${SITE_URL}/business/franchise#franchise-faq`,
          FAQS_DATA.map((f) => ({ q: f.question, a: f.answer })),
        ),
        "isPartOf": { "@id": `${SITE_URL}/business/franchise#webpage` },
      },
      {
        "@type": "Service",
        "@id": `${SITE_URL}/business/franchise#service`,
        "name": "EV Charging Station Franchise Program",
        "provider": { "@id": `${SITE_URL}/#organization` },
        "areaServed": "IN",
        "serviceType": "EV charging station franchise",
        "description": "Turnkey franchise models for establishing EV fast charging stations with make-in-India hardware, central CMS software, and full operational support.",
        "hasOfferCatalog": { "@id": `${SITE_URL}/business/franchise#models` },
      },
      {
        "@type": "OfferCatalog",
        "@id": `${SITE_URL}/business/franchise#models`,
        "name": "Relux Electric EV Charging Franchise Models",
        "itemListElement": DEFAULT_MODELS.map((model) => ({
          "@type": "Offer",
          "name": `${model.title} EV Charging Station Franchise (${model.capacity})`,
          "description": `${model.desc} Space requirement: ${model.space}.`,
          "price": priceInRupees(model.price),
          "priceCurrency": "INR",
          "availability": "https://schema.org/InStock",
          "url": `${SITE_URL}/business/franchise`,
          "image": `${SITE_URL}${encodeURI(model.image)}`,
          "itemOffered": { "@id": `${SITE_URL}/business/franchise#service` },
          "seller": { "@id": `${SITE_URL}/#organization` },
        })),
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Business", url: `${SITE_URL}/business` },
        { name: "EV Charging Station Franchise", url: `${SITE_URL}/business/franchise` },
      ]),
    ],
  };

  return (
    <main
      suppressHydrationWarning
      className="w-full overflow-x-hidden bg-black min-h-screen font-poppins selection:bg-[#00b14f] selection:text-black"
      style={{ fontFamily: '"Poppins", "Poppins Fallback", var(--font-poppins), sans-serif' }}
    >
      {/* Structured data: only the models, prices and terms shown on this page (FAQPage schema intentionally omitted) */}
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(pageSchema) }}
      />

      {/* 1. Hero Section */}
      <HeroSection />
      {/* 4. Franchise Models (5 Cards Grid with Popup EnquiryModal) */}
      <FranchiseModels />
      <PaybackAndRoiSection />
      {/* How The Relux Franchise Works Section */}
      <HowFranchiseWorksSection />
      {/* What Are You Investing In Section */}
      <WhatAreYouInvestingIn />
      {/* Franchise Terms & Guidelines */}
      <FranchiseTerms />
      {/* How It Works Section */}
      {/* <HowItWorksSection /> */}
      {/* Why Partner With RELUX? */}
      {/* <WhyPartnerSection /> */}
      {/* 7. Franchise Requirements */}
      {/* <RequirementsSection /> */}
      {/* 7b. Suitable Partner Profiles */}
      {/* <SuitablePartnerSection /> */}



      {/* 2. India's EV Revolution Section */}
      {/* <EvRevolutionSection /> */}



      {/* Technology Section */}
      {/* <TechnologySection /> */}

      {/* 3. What Relux Brings For You (Value Proposition) */}
      {/* <ValuePropsSection /> */}

      {/* 5. Approximate Charging Times & Why EV Charging Business */}
      {/* <ChargingTimesSection /> */}

      {/* 6. Your Money Back in 3-4 Years & Calculate Your Returns */}
      
    

      {/* 8. FAQ */}
      <FranchiseFaqSection />
      {/* 9. Final CTA */}
      <FranchiseCtaSection />

    </main>
  );
}
