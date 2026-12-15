import type { Metadata } from "next";
import HomeHero from "./include/hero";
// Removed for now; the guarantee is shown as a tag line in the hero instead
// import HomeExclusiveBenefits from "./include/exclusive-benefits";
import HomeNewsMarquee, { type HomeNewsInitial } from "./include/news-marquee";
import HomeCaaS from "./include/caas";
import HomeAbout from "./include/about";
import HomeCTABanner from "./include/cta-banner";
import HomePartners from "./include/partners";
import HomeBusiness from "./include/business";
import HomeUpdates, { type BlogPost, type HomeBlogCard } from "./include/updates";
import SimpleABC from "./include/simple-abc";
import HomeAppFeature from "./include/app-feature";
import HomeContactCTA from "./include/contact-cta";
import HomeFAQ from "./include/faq";
import { HOME_FAQS } from "./include/faqData";
import { SITE_URL } from "@/app/ui/baceurl";
import { PARTNER_GUARANTEES } from "@/app/ui/guarantees";
import { ORG_ID, WEBSITE_ID, fetchApiList, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { JsonLd } from "@/app/ui/landing";
import { videoListJsonLd } from "@/app/ui/videoSchema";

// Static export: lets the build-time no-store fetches run instead of marking the page dynamic.
export const dynamic = "force-static";

export const metadata: Metadata = {
  alternates: {
    canonical: `${SITE_URL}/`,
  },
};

// Breadcrumb schema for navigation hierarchy
// Emitted as its own JSON-LD block, so it needs its own @context (inside a @graph the parent supplies it).
const homeBreadcrumbs = {
  "@context": "https://schema.org",
  ...breadcrumbJsonLd([{ name: "Home", url: `${SITE_URL}/` }]),
};

// What Relux offers, as structured data, so search engines and AI assistants can answer "what does Relux offer?"
// Figures are the ones published on the franchise / zero investment / CaaS pages. Not shown on the page.
const SERVICES = [
  {
    name: "EV Charging Station Franchise",
    url: `${SITE_URL}/business/franchise`,
    description: `Own a Relux DC fast EV charging station: 60 kW from ₹10 lakh, 120 kW ₹20 lakh, 240 kW Super Hub ₹1 crore. Expected payback 3–5 years. Partner guarantees: ${PARTNER_GUARANTEES.join(", ")} (terms as per the Relux Electric franchise agreement).`,
  },
  {
    name: "Zero Investment EV Charger Hosting",
    url: `${SITE_URL}/business/zero-investment`,
    description: "Host a Relux EV charging station on your land with zero investment; Relux funds, installs and maintains it and you earn a revenue share.",
  },
  {
    name: "Charger as a Service (CaaS)",
    url: `${SITE_URL}/business/caas`,
    description: "Lease EV chargers from Relux instead of buying them; Relux provides the infrastructure, technology, operations and support.",
  },
  {
    name: "Fleet EV Charging",
    url: `${SITE_URL}/business/fleet-charging`,
    description: "Depot and highway DC fast charging for cab, bus and truck fleets with scheduling and fleet software.",
  },
  {
    name: "Public DC Fast EV Charging",
    url: `${SITE_URL}/locations`,
    description: "24x7 CCS2 DC fast EV charging stations across Tamil Nadu and India, including highway toll plazas.",
  },
];

const servicesJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  "@id": `${SITE_URL}/#services`,
  name: "Relux Electric EV charging services",
  itemListElement: SERVICES.map((s, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Service",
      name: s.name,
      description: s.description,
      url: s.url,
      serviceType: "EV charging",
      areaServed: { "@type": "Country", name: "India" },
      provider: { "@id": ORG_ID },
    },
  })),
};

const homepageSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: `${SITE_URL}/`,
      name: "Relux Electric - EV Charging Company in India",
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORG_ID },
      description: "Explore EV charging infrastructure, fast charging networks, charger installation, franchise opportunities and highway EV charging solutions from Relux Electric.",
      keywords: [
        "EV Charging Company in India",
        "Best EV Charging Company in India",
        "EV Charging Network in India",
        "Best EV Charging Company in Tamil Nadu",
        "EV Charging Station Franchise in India",
        "EV Charging Station Franchise in Tamil Nadu",
        "EV Fast Charging Network",
        "EV Charging Infrastructure",
        "EV Charger Installation",
        "End-to-End EV Charging Solutions",
        "Highway EV Charging Stations in Tamil Nadu and India",
        "EV Charging Network in Tamil Nadu and India",
        "Good EV Charging Company in India",
        "Good EV Charging Company in Tamil Nadu",
        "Profitable EV Charging Company in India",
        "Profitable EV Charging Company in Tamil Nadu",
      ],
      mainEntity: { "@id": `${SITE_URL}/#homepage-faq` },
    },
    {
      ...faqJsonLd(`${SITE_URL}/#homepage-faq`, HOME_FAQS),
      isPartOf: { "@id": `${SITE_URL}/#webpage` },
    },
  ],
};

// Section data is fetched at build time so it is in the static HTML: the sections show straight away instead of
// rendering empty while the browser fetches. Each section still refreshes from the backend after it loads.
export default async function Home() {
  const [shorts, articles, updates, blogs, aboutImages, networkStats] = await Promise.all([
    fetchApiList<NonNullable<HomeNewsInitial["shorts"]>[number]>("/api/home-shorts/"),
    fetchApiList<NonNullable<HomeNewsInitial["articles"]>[number]>("/api/articles/"),
    fetchApiList<NonNullable<HomeNewsInitial["updates"]>[number]>("/api/latest-updates/"),
    fetchApiList<BlogPost>("/api/blogs/"),
    fetchApiList<{ image?: string; alt_text?: string }>("/api/home-about-images/"),
    fetchApiList<{ locations?: number; charge_points?: number; now_building?: number }>("/api/network-stats/"),
  ]);
  // The carousel shows 10 cards with a short snippet; sending full blog bodies made the home HTML ~400 KB
  // Only the fields a card shows (no full content, subtopics or dates), to keep the home page HTML small.
  const homeBlogCards: HomeBlogCard[] = blogs.slice(0, 10).map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    image: p.image,
    alt_text: p.alt_text,
    excerpt: (p.excerpt || "").slice(0, 400),
    content: p.excerpt ? "" : (p.content || "").replace(/<[^>]+>/g, " ").slice(0, 400),
  }));

  return (
    <div
      className="flex min-h-screen flex-col bg-black font-poppins"
      style={{ fontFamily: '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}
    >
      <JsonLd data={servicesJsonLd} />
      <JsonLd data={homepageSchema} />
      <JsonLd data={homeBreadcrumbs} />
      {/* Shorts from the backend, rebuilt on every build */}
      {(() => {
        const videos = videoListJsonLd(shorts, "Relux Electric YouTube Shorts", `${SITE_URL}/#shorts`);
        return videos ? <JsonLd data={videos} /> : null;
      })()}
      <HomeHero />
      <HomeNewsMarquee initial={{ shorts, articles, updates }} />
      <HomeCaaS />
      <HomeAbout initialImages={aboutImages} />
      <HomeCTABanner />
      <HomePartners />
      <HomeBusiness />
      {/* <HomeExclusiveBenefits /> */}
      <HomeUpdates initialPosts={blogs.length > 0 ? homeBlogCards : undefined} />
      <SimpleABC initialStats={networkStats[0]} />
      <HomeAppFeature />
      <HomeContactCTA />
      <HomeFAQ />
    </div>
  );
}
