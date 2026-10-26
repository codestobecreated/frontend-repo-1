import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { Band, Cards, CtaBand, Faq, JsonLd, LandingHero, LinkList, Table } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/franchise-verification`;
const TITLE = "Verify Relux Franchise Offers – Avoid Scams | Relux";
const DESCRIPTION =
  "Avoid fake EV charging franchise offers. Official Relux Electric contacts, company CIN, payment rules and red flags to check before you pay.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["Relux franchise scam", "EV charging franchise fraud", "fake EV franchise offer", "verify Relux Electric", "Relux Electric CIN", "EV franchise scam alert"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};

// Company identity as recorded with the Ministry of Corporate Affairs (verify at mca.gov.in).
const COMPANY = {
  name: "Relux Electric Private Limited",
  cin: "U34202TN2022PTC150346",
  office: "No:16/8, PRV Towers, Ground floor, Grand Southern Trunk Rd, Ramapuram, Guindy, Chennai, Tamil Nadu 600032",
};

const FAQS = [
  { q: "How do I know a Relux franchise offer is genuine?", a: "Contact Relux directly on +91-9884866993 or enquiry@reluxelectric.com, or visit the Chennai head office, and confirm the person and the offer before sharing documents or paying anything." },
  { q: "How does Relux accept franchise payments?", a: "All Relux transactions are GST billed and paid by RTGS or bank transfer only — cash is not accepted. Payment is made after site feasibility and against a written agreement and GST invoice from Relux." },
  { q: "Where can I check Relux's company registration?", a: `Search the CIN ${COMPANY.cin} on the Ministry of Corporate Affairs portal (mca.gov.in) to see the registered company details.` },
  { q: "What should I do if I suspect a fake offer?", a: "Stop all payments, keep copies of messages and receipts, inform Relux on +91-9884866993 or enquiry@reluxelectric.com, and report the fraud on the national cybercrime portal (cybercrime.gov.in) or helpline 1930." },
];

export default function FranchiseVerificationPage() {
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
        about: { "@id": ORG_ID },
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Franchise verification", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, FAQS),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Trust & safety"
        title="Verify before you pay:"
        highlight="Relux franchise scam alert"
        intro="Fake EV charging franchise offers are common. Here's how to confirm you are dealing with Relux Electric — and how Relux actually takes payments."
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Franchise verification", href: "/franchise-verification" },
        ]}
        cta={{ label: "Contact Relux directly", href: "/contact" }}
      />

      <Band title="Official Relux Electric details">
        <Table
          rows={[
            ["Website", "reluxelectric.com"],
            ["Phone", "+91-9884866993"],
            ["Email", "enquiry@reluxelectric.com"],
            ["Head office", COMPANY.office],
            ["Registered company", `${COMPANY.name} — CIN ${COMPANY.cin} (check at mca.gov.in)`],
            ["Driver app", "Relux Electric on Google Play and the App Store"],
          ]}
        />
      </Band>

      <Band tone="dark" title="How a genuine Relux franchise works">
        <Cards
          tone="dark"
          items={[
            { title: "Site feasibility first", text: "Relux assesses the proposed site — power, access and traffic — and gives feasibility guidance before any order." },
            { title: "Written terms & GST billing", text: "Every transaction is GST billed against a written agreement and invoice from Relux." },
            { title: "Bank transfer only", text: "Payments are by RTGS or bank transfer to Relux. Cash is not accepted, and payment goes to the company, not to an individual." },
          ]}
        />
      </Band>

      <Band title="Red flags" lead="Scams often follow similar patterns. Stay alert and know what the warning signs are.">
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-zinc-800 font-medium">
          <li className="rounded-2xl border border-black/10 p-5">You are asked to pay in cash, by UPI to a personal number, or into an individual&apos;s bank account.</li>
          <li className="rounded-2xl border border-black/10 p-5">Contact only happens over WhatsApp or social media, from numbers or emails that aren&apos;t Relux&apos;s official ones.</li>
          <li className="rounded-2xl border border-black/10 p-5">You&apos;re pressured to pay a &quot;registration&quot; or &quot;approval&quot; fee before any site assessment.</li>
          <li className="rounded-2xl border border-black/10 p-5">There&apos;s no GST invoice, written agreement or company letterhead.</li>
          <li className="rounded-2xl border border-black/10 p-5">Websites or pages that look like Relux but use a different domain.</li>
          <li className="rounded-2xl border border-black/10 p-5">Offers that don&apos;t match the published franchise models and terms.</li>
        </ul>
      </Band>

      <Band tone="dark" title="Frequently asked questions">
        <Faq faqs={FAQS} tone="dark" />
      </Band>

      <Band title="Official franchise information">
        <LinkList links={[{ href: "/business/franchise", label: "Franchise models & terms" }, { href: "/business/refundable-franchise", label: "Refundable franchise explained" }, { href: "/ev-charging-station-cost", label: "Station cost guide" }]} />
      </Band>

      <CtaBand title="Not sure about an offer?" text="Call or email Relux before you pay anything." primary={{ label: "Contact Relux", href: "/contact" }} secondary={{ label: "Call +91-9884866993", href: "tel:+919884866993" }} />
    </main>
  );
}
