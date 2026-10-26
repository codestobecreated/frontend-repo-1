import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { loadBlogs } from "@/app/ui/llms";
import { DEFAULT_MODELS } from "@/app/business/franchise/include/franchiseModelsData";
import { Band, Cards, CtaBand, Faq, JsonLd, LandingHero, LinkList, Table } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/business/refundable-franchise`;
const TITLE = "Refundable EV Charging Franchise – How It Works | Relux";
const DESCRIPTION =
  "Relux refundable EV charging franchise: performance-linked protection, monthly support up to ₹10,000, ₹5/unit above 4,000 units and a buyback option.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["refundable EV charging station franchise", "refundable EV franchise", "EV charging franchise with buyback", "low risk EV charging business", "EV charging franchise minimum guarantee", "safe EV charging investment"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};

// Terms below are worded as Relux publishes them in its franchise blogs; anything plan-specific says so.
const TERMS = [
  ["What is protected", "Part of the franchise investment, under performance-linked conditions, on eligible dealership plans."],
  ["Monthly support", "Up to ₹10,000 per month, as per the applicable dealership plan."],
  ["Usage incentive", "₹5 per unit (kWh) for charging consumption above 4,000 units a month, subject to the dealership terms."],
  ["Buyback / exit", "Available as an option. It is not a full refund of the initial investment — the amount depends on the valuation at the time of exit, whether that is after three months or a year."],
  ["On buyback or exit", "Relux handles the applicable electricity (EB) and rental expenses."],
  ["Ownership", "Partners may have the option to take ownership of the station later."],
  ["ROI", "Relux does not promise a guaranteed ROI. A station may be projected to recover its investment in about three years; Relux's expected ROI range is 3–5 years."],
];

export default async function RefundableFranchisePage() {
  const blogs = await loadBlogs();
  const related = blogs.filter((b) => /refundable|buyback|minimum-guarantee|promising-ev-charging-company|top-ev-charging-companies/.test(b.slug)).slice(0, 4);

  const faqs = [
    {
      q: "What is a refundable EV charging station franchise?",
      a: "With Relux Electric it is a franchise where part of the investment is protected under performance-linked conditions on eligible dealership plans, backed by monthly support of up to ₹10,000 and a ₹5-per-unit incentive above 4,000 units a month.",
    },
    {
      q: "Is the whole franchise fee refunded?",
      a: "No. Relux states that the buyback option does not mean a full refund of the initial investment; the buyback amount depends on the valuation at the time of exit.",
    },
    {
      q: "Is the ROI guaranteed?",
      a: "No. Relux does not promise a guaranteed ROI. The expected ROI period is 3–5 years depending on traffic, location, electricity tariff and charger utilisation.",
    },
    {
      q: "Which franchise models qualify?",
      a: `Eligibility depends on the dealership plan. Relux's franchise models are ${DEFAULT_MODELS.map((m) => `${m.title} (${m.price})`).join(", ")} — ask the franchise team which plans include the refundable terms.`,
    },
    {
      q: "Who is the refundable model for?",
      a: "Investors who want extra confidence when entering the EV charging business — for example first-time franchisees or landowners who want a defined exit route.",
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${URL}#webpage`,
        url: URL,
        name: TITLE,
        description: DESCRIPTION,
        publisher: { "@id": ORG_ID },
        about: { "@id": `${SITE_URL}/business/franchise#service` },
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Business", url: `${SITE_URL}/business` },
        { name: "Refundable franchise", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, faqs),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="EV charging franchise"
        title="Refundable EV Charging"
        highlight="Station Franchise"
        intro="A lower-risk way into EV charging. Protect your investment under performance-linked conditions, and get monthly support, a usage incentive, and a clear, valuation-based exit."
        image="/franchise/120 kW.webp"
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Business", href: "/business" },
          { name: "Refundable franchise", href: "/business/refundable-franchise" },
        ]}
        cta={{ label: "See franchise models", href: "/business/franchise" }}
      />

      <Band title="How the refundable model works" lead="Exact terms depend on your dealership plan and are set out in your agreement.">
        <Table rows={TERMS} />
      </Band>

      <Band tone="dark" title="What it means for you">
        <Cards
          tone="dark"
          items={[
            { title: "Support while the station ramps up", text: "Monthly support of up to ₹10,000 helps cover the early months while EV traffic at a new site builds." },
            { title: "Bonus revenue as usage grows", text: "Above 4,000 units a month you earn an extra ₹5 per unit on top of normal charging revenue." },
            { title: "A defined exit", text: "If you need to exit, the buyback is based on the station's valuation at that time — not a full refund, but not a dead end either." },
          ]}
        />
      </Band>

      <Band title="Frequently asked questions">
        <Faq faqs={faqs} />
      </Band>

      {related.length > 0 && (
        <Band tone="dark" title="Read more from Relux">
          <ul className="space-y-3">
            {related.map((b) => (
              <li key={b.slug}>
                <a href={`/activity-hub/blogs/${b.slug}`} className="text-white font-bold hover:text-[#00b14f]">{b.title} →</a>
              </li>
            ))}
          </ul>
        </Band>
      )}

      <Band title="Compare your options">
        <LinkList
          links={[
            { href: "/business/compare", label: "Franchise vs CaaS vs Zero Investment" },
            { href: "/ev-charging-station-cost", label: "EV charging station cost guide" },
            { href: "/business/zero-investment", label: "Zero investment hosting" },
          ]}
        />
      </Band>

      <CtaBand
        title="Want to know more about our refundable plans?"
        text="Get the dealership plan terms in writing before you invest."
        primary={{ label: "Contact the franchise team", href: "/contact" }}
        secondary={{ label: "Call +91-9884866993", href: "tel:+919884866993" }}
      />
    </main>
  );
}
