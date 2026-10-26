import type { Metadata } from "next";
import Image from "next/image";
import { SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { ALL_FAQS } from "@/app/faq/include/faqData";
import { Band, Cards, CtaBand, Faq, JsonLd, LandingHero, LinkList } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/app`;
const APP_STORE = "https://apps.apple.com/in/app/relux-electric/id1552174323";
const PLAY_STORE = "https://play.google.com/store/apps/details?id=com.namp.relux";
const TITLE = "Relux Electric EV Charging App – Android & iOS";
const DESCRIPTION =
  "Find EV chargers on a live map, plan routes, start charging by QR, RFID or AutoCharge and pay by UPI. Free Relux Electric app on Android and iOS.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["Relux Electric app", "EV charging app India", "EV charging station finder app", "EV charging app UPI", "RFID EV charging", "AutoCharge"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};

// Features from the app store listing and the app answers on /faq.
const FEATURES = [
  { title: "Live station map", text: "Find Relux stations near you or by city, area or pincode, filter by connector and see real-time status — Available, In Use or Offline." },
  { title: "Route search", text: "Enter a start and destination to see every Relux station along a highway route, then get turn-by-turn directions." },
  { title: "Scan, tap or plug in", text: "Start a session by scanning the charger's QR code, tapping an RFID card, or automatically with AutoCharge." },
  { title: "Wallet & UPI", text: "Top up by UPI, credit/debit card, net banking or external wallets. Wallet balance doesn't expire while your account is active." },
  { title: "Live progress & alerts", text: "Watch charging progress remotely and get alerts for low balance, charge complete and invoices." },
  { title: "History & invoices", text: "See every session with units, duration and amount, and download invoices for recharges." },
];

const pick = (ids: string[]) => ids.map((id) => ALL_FAQS.find((f) => f.id === id)).filter((f): f is (typeof ALL_FAQS)[number] => Boolean(f)).map((f) => ({ q: f.question, a: f.answer.replace(/\\n/g, " ") }));

export default function AppPage() {
  const faqs = pick(["aa1", "aa2", "aa3", "aa5", "ra1", "ra4", "pr1", "pr6"]);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MobileApplication",
        "@id": `${URL}#app`,
        name: "Relux Electric",
        operatingSystem: "Android, iOS",
        applicationCategory: "TravelApplication",
        description: DESCRIPTION,
        offers: { "@type": "Offer", price: 0, priceCurrency: "INR" },
        downloadUrl: [PLAY_STORE, APP_STORE],
        publisher: { "@id": ORG_ID },
        featureList: FEATURES.map((f) => f.title),
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Relux app", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, faqs),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Relux Electric app"
        title="Find a charger, charge, and pay —"
        highlight="all in one app"
        intro="The Relux Electric app finds a charger near you or along your route, starts the session and handles payment and invoices. Free on Android and iOS."
        image="/images/relux-electric-charge-smarter-app.webp"
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Relux app", href: "/app" },
        ]}
      />
      <Band title="Download the app">
        {/* The store badges are white artwork, so they sit on black pills to show on this light band */}
        <div className="flex flex-wrap gap-4">
          <a href={PLAY_STORE} target="_blank" rel="noopener noreferrer" aria-label="Get Relux Electric on Google Play" className="inline-flex items-center rounded-2xl bg-black px-4 py-2 shadow-md hover:bg-zinc-800 transition-colors">
            <Image src="/images/relux-electric-app-download-google-play.webp" alt="Get the Relux Electric app on Google Play" width={180} height={54} />
          </a>
          <a href={APP_STORE} target="_blank" rel="noopener noreferrer" aria-label="Download Relux Electric on the App Store" className="inline-flex items-center rounded-2xl bg-black px-4 py-2 shadow-md hover:bg-zinc-800 transition-colors">
            <Image src="/images/relux-electric-app-download-app-store.webp" alt="Download the Relux Electric app on the App Store" width={180} height={54} />
          </a>
        </div>
      </Band>
      <Band tone="dark" title="Features">
        <Cards tone="dark" items={FEATURES} />
      </Band>
      <Band title="Frequently asked questions">
        <Faq faqs={faqs} />
      </Band>
      <Band tone="dark" title="Guides">
        <div className="bg-white rounded-3xl p-6">
          <LinkList links={[{ href: "/how-to-charge", label: "How to charge at a Relux station" }, { href: "/faq", label: "All app & payment FAQs" }, { href: "/highway-ev-charging", label: "Highway charging stops" }]} />
        </div>
      </Band>
      <CtaBand title="Charge smarter" text="Download the Relux Electric app and find your nearest charger." primary={{ label: "Open the station map", href: "/locations" }} secondary={{ label: "Get it on Google Play", href: PLAY_STORE }} more={[{ label: "Download on the App Store", href: APP_STORE }]} />
    </main>
  );
}
