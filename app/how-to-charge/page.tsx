import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, faqJsonLd } from "@/app/ui/seo";
import { ALL_FAQS } from "@/app/faq/include/faqData";
import { Band, Cards, CtaBand, Faq, JsonLd, LandingHero, LinkList } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/how-to-charge`;
const TITLE = "How to Charge Your EV at a Relux Station";
const DESCRIPTION =
  "How to charge your EV at a Relux station: find a charger, top up the app wallet, start by QR, RFID or AutoCharge and pay per kWh.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["how to charge EV at charging station", "how to use EV charging station India", "EV charging app payment UPI", "RFID EV charging card", "AutoCharge EV", "public EV charging steps"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};

// Step text follows the answers on /faq, so both pages say the same thing.
const STEPS = [
  { name: "Find a station", text: "Open the Relux Electric app or the station map on reluxelectric.com. The map shows real-time availability (Available, In Use or Offline), distance and pricing; for road trips use Route Search to see every Relux station between your start and destination." },
  { name: "Sign up and add your car", text: "Enter your mobile number and email, complete OTP verification and add your vehicle details to your profile." },
  { name: "Top up your wallet", text: "Open Wallet, enter an amount and pay by UPI, credit/debit card, net banking or an external wallet." },
  { name: "Plug in and start", text: "Connect the CCS2 (DC) or Type 2 (AC) connector to your car, then start the session by scanning the charger's QR code, selecting the charger in the app, tapping your RFID card, or simply plugging in if AutoCharge is set up." },
  { name: "Monitor the session", text: "The app shows live charging status and notifies you when charging is done." },
  { name: "Stop and pay", text: "Stop any time from the app — you are billed only for the units (kWh) used. The session summary shows units, duration and the amount charged, and invoices are in Transaction History." },
];

const pick = (ids: string[]) => ids.map((id) => ALL_FAQS.find((f) => f.id === id)).filter((f): f is (typeof ALL_FAQS)[number] => Boolean(f)).map((f) => ({ q: f.question, a: f.answer.replace(/\\n/g, " ") }));

export default function HowToChargePage() {
  const faqs = pick(["pt2", "pt3", "pt4", "pt5", "pt7", "ra4", "ra1", "fs9", "pr4", "fs10"]);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "HowTo",
        "@id": `${URL}#howto`,
        name: "How to charge your electric car at a Relux Electric station",
        description: DESCRIPTION,
        image: OG_IMAGE_URL,
        tool: [{ "@type": "HowToTool", name: "Relux Electric app" }],
        step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${URL}#step-${i + 1}` })),
        publisher: { "@id": ORG_ID },
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "How to charge", url: URL },
      ]),
      faqJsonLd(`${URL}#faq`, faqs),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Charging guide"
        title="How to charge your EV at a"
        highlight="Relux station"
        intro="Six steps from finding a charger to paying per kWh — plus RFID, AutoCharge and what to do if a charger isn't working."
        crumbs={[
          { name: "Home", href: "/" },
          { name: "How to charge", href: "/how-to-charge" },
        ]}
        cta={{ label: "Get the Relux app", href: "/app" }}
      />

      <Band title="Step by step">
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {STEPS.map((s, i) => (
            <li key={s.name} id={`step-${i + 1}`} className="bg-[#d2f8db] rounded-3xl p-6">
              <p className="text-[#00964a] text-xs font-black uppercase tracking-widest">Step {i + 1}</p>
              <h3 className="text-xl font-black text-black mt-1">{s.name}</h3>
              <p className="text-zinc-800 text-sm leading-relaxed mt-2 font-medium">{s.text}</p>
            </li>
          ))}
        </ol>
      </Band>

      <Band tone="dark" title="Faster ways to start a session">
        <Cards
          tone="dark"
          items={[
            { title: "QR code", text: "Scan the QR code on the charger with the Relux app and confirm the session." },
            { title: "RFID card", text: "Order an RFID card in the app, assign it by scanning its QR code, then just tap it on the charger. Lost cards can be deactivated with OTP." },
            { title: "AutoCharge", text: "Register your car's charging port once in the app; after that, charging starts automatically when you plug in — no app or QR needed. RFID and AutoCharge can be used on the same car." },
          ]}
        />
      </Band>

      <Band title="Good charging habits">
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-zinc-800 font-medium">
          <li className="rounded-2xl border border-black/10 p-5">Use DC fast charging on trips and AC for daily top-ups — DC is fast, AC is gentler and cheaper to install at home.</li>
          <li className="rounded-2xl border border-black/10 p-5">Charge to around 80% on fast chargers; the last 20% is slower and occasional fast charging is safe for the battery.</li>
          <li className="rounded-2xl border border-black/10 p-5">Move your car once the session ends so the next driver can charge.</li>
          <li className="rounded-2xl border border-black/10 p-5">Check the station&apos;s status in the app before you set off, especially at night or on highways.</li>
        </ul>
      </Band>

      <Band tone="dark" title="Frequently asked questions">
        <Faq faqs={faqs} tone="dark" />
      </Band>

      <Band title="Related guides">
        <LinkList
          links={[
            { href: "/guides/ev-charger-types-india", label: "EV charger & connector types" },
            { href: "/pricing", label: "How EV charging is priced" },
            { href: "/tools/charging-time-calculator", label: "Charging time calculator" },
            { href: "/highway-ev-charging", label: "Highway charging stops" },
            { href: "/glossary", label: "EV charging glossary" },
          ]}
        />
      </Band>

      <CtaBand
        title="Ready to charge?"
        text="Find the nearest Relux station and check live availability."
        primary={{ label: "Open the station map", href: "/locations" }}
        secondary={{ label: "Get the app", href: "/app" }}
      />
    </main>
  );
}
