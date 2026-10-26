import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { loadBlogs } from "@/app/ui/llms";
import { Band, CtaBand, Faq, JsonLd, LandingHero, LinkList } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/business/dealership`;
const TITLE = "Become a Relux EV Charging Dealer | Dealership Programme";
const DESCRIPTION =
  "Start an EV charging dealership with Relux Electric: who it's for, five steps from budget and site to DISCOM approval, installation and training.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["EV charging dealership", "EV charger dealer India", "EV charging distributor", "how to start EV charging dealership", "Relux dealer"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};

// Steps and positioning as Relux describes them in its dealership guide; fees and terms are set per plan.
const STEPS = [
  { name: "Plan your budget", text: "Cover the upfront cost, any monthly fees and the expected payback. Cost depends on the charger type and location; Relux works with dealers at different budget levels." },
  { name: "Pick the site", text: "Look for traffic and EV owners nearby, reliable grid power, easy access and parking space." },
  { name: "Get approvals", text: "Apply to the DISCOM for the power connection and follow Ministry of Power / BEE guidelines for public charging." },
  { name: "Install and commission", text: "Relux supplies and installs the chargers and connects them to its CMS and the Relux Electric app." },
  { name: "Train and launch", text: "Relux trains you and your team on operations, billing and customer support before the station goes live." },
];

const FAQS = [
  { q: "Who can become a Relux EV charging dealer?", a: "Entrepreneurs and businesses that want to run EV charging in their area — including those without technical knowledge, since Relux provides training and support." },
  { q: "How much does an EV charging dealership cost?", a: "It depends on the charger type and location. Relux works with dealers at different budget levels; see the franchise models (60 kW from ₹10 lakh) and the cost guide for typical station investments." },
  { q: "What support does a dealer get?", a: "Chargers, installation, the charging management software and app listing, training and ongoing technical support. Some dealership plans include monthly support of up to ₹10,000 and a ₹5 per-unit incentive above 4,000 units a month, as per the applicable plan terms." },
  { q: "Is a dealership different from a franchise?", a: "Both let you run a Relux-supported charging business; the exact rights, territory and commercial terms depend on the plan you sign. Ask the Relux team to compare dealership and franchise options for your location." },
];

export default async function DealershipPage() {
  const blogs = await loadBlogs();
  const related = blogs.filter((b) => /dealership|dealer/.test(b.slug)).slice(0, 3);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "HowTo",
        "@id": `${URL}#howto`,
        name: "How to start an EV charging dealership with Relux",
        description: DESCRIPTION,
        step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text })),
        publisher: { "@id": ORG_ID },
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Business", url: `${SITE_URL}/business` },
        { name: "Dealership", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, FAQS),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Dealership programme"
        title="Become a Relux"
        highlight="EV charging dealer"
        intro="Run an EV charging business in your area with Relux's chargers, software, training and support — no technical background needed."
        image="/franchise/60 kW.webp"
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Business", href: "/business" },
          { name: "Dealership", href: "/business/dealership" },
        ]}
        cta={{ label: "Enquire about dealership", href: "/contact" }}
      />

      <Band title="Five steps to your dealership">
        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {STEPS.map((s, i) => (
            <li key={s.name} className="bg-[#d2f8db] rounded-3xl p-6">
              <p className="text-[#00964a] text-xs font-black uppercase tracking-widest">Step {i + 1}</p>
              <h3 className="text-xl font-black text-black mt-1">{s.name}</h3>
              <p className="text-zinc-800 text-sm leading-relaxed mt-2 font-medium">{s.text}</p>
            </li>
          ))}
        </ol>
      </Band>

      <Band tone="dark" title="Frequently asked questions">
        <Faq faqs={FAQS} tone="dark" />
      </Band>

      <Band title="Compare & read more">
        <LinkList
          links={[
            { href: "/business/compare", label: "Franchise vs CaaS vs Zero Investment" },
            { href: "/business/franchise", label: "Franchise models" },
            { href: "/franchise-verification", label: "Verify official Relux offers" },
            ...related.map((b) => ({ href: `/activity-hub/blogs/${b.slug}`, label: b.title ?? "Dealership guide" })),
          ]}
        />
      </Band>

      <CtaBand title="Interested in a dealership?" text="Tell us your location and budget — the Relux team will share the plan terms with you." primary={{ label: "Contact Relux", href: "/contact" }} secondary={{ label: "Call +91-9884866993", href: "tel:+919884866993" }} />
    </main>
  );
}
