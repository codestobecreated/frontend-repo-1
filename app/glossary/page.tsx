import type { Metadata } from "next";
import { SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, breadcrumbJsonLd, slugify } from "@/app/ui/seo";
import { Band, CtaBand, JsonLd, LandingHero, LinkList } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/glossary`;
const TITLE = "EV Charging Glossary: kW, kWh, CCS2, OCPP | Relux";
const DESCRIPTION =
  "Plain-English EV charging terms used in India: kW, kWh, AC, DC, CCS2, Type 2, SoC, OCPP, RFID, UBC, ToD tariff and more.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["EV charging glossary", "EV terms explained", "what is CCS2", "what is SoC EV", "what is OCPP", "kW vs kWh", "what is CPO EV charging"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};

const TERMS: { term: string; def: string; link?: string }[] = [
  { term: "AC charging", def: "Charging where the car's on-board charger converts grid alternating current to direct current for the battery. Speed is limited by the on-board charger, typically 3.3–11 kW.", link: "/guides/ev-charger-types-india" },
  { term: "AutoCharge", def: "A Relux app feature that starts a charging session automatically when you plug in, without opening the app or scanning a QR code.", link: "/how-to-charge" },
  { term: "Battery capacity (kWh)", def: "How much energy the battery stores. A 40 kWh battery charged from 20% to 80% takes in about 24 kWh." },
  { term: "Bharat AC-001 / DC-001", def: "Early Indian charging standards for low-power AC and low-voltage DC charging, used by first-generation fleet EVs. New cars use CCS2 and Type 2.", link: "/guides/ev-charger-types-india" },
  { term: "Battery swapping", def: "Exchanging a depleted battery for a charged one instead of charging the vehicle; mostly used by two- and three-wheelers." },
  { term: "CaaS (Charger as a Service)", def: "A Relux model where a business leases a charger instead of buying it, keeps the charging revenue and takes ownership at the end of the lease.", link: "/business/caas" },
  { term: "CCS2", def: "Combined Charging System 2 — the connector used by almost all new electric cars in India for DC fast charging. It combines a Type 2 AC inlet with two DC pins.", link: "/guides/ev-charger-types-india" },
  { term: "Charging curve", def: "How charging power changes during a session. Power is highest at low state of charge and drops as the battery fills, especially above about 80%." },
  { term: "CMS (Charging Management System)", def: "Cloud software that monitors chargers, starts and stops sessions, handles payments and reports uptime for a charging network." },
  { term: "CPO (Charge Point Operator)", def: "The company that operates public charging stations and sells charging to drivers. Relux Electric is a CPO." },
  { term: "DC fast charging", def: "Charging where the station converts power and feeds the battery directly, typically 30 kW to 240 kW or more, limited by the car's maximum DC power.", link: "/guides/ev-charger-types-india" },
  { term: "DISCOM", def: "The electricity distribution company that supplies power and sanctions load for a charging station — in Tamil Nadu, TNPDCL (formerly TANGEDCO)." },
  { term: "Franchise (EV charging)", def: "A model where an investor buys and owns a branded charging station while the network provides chargers, software, installation and support.", link: "/business/franchise" },
  { term: "GST on EV charging", def: "Public EV charging is a service taxed at 18% GST, which is included in the per-kWh price shown to drivers.", link: "/pricing" },
  { term: "Idle fee", def: "A charge some networks apply when a car stays plugged in after charging has finished, to keep chargers free for others." },
  { term: "kW (kilowatt)", def: "A unit of power — how fast energy flows. Charger ratings (7.4 kW, 60 kW, 120 kW) are in kW." },
  { term: "kWh (kilowatt-hour)", def: "A unit of energy — what you are billed for. Charging at 60 kW for one hour delivers 60 kWh.", link: "/pricing" },
  { term: "MIDC / ARAI range", def: "Certified driving range from India's Modified Indian Driving Cycle test (ARAI-certified). Real-world range is usually lower, especially at highway speeds." },
  { term: "OCPP", def: "Open Charge Point Protocol — the open standard chargers use to talk to a charging management system, so chargers and software from different makers work together." },
  { term: "On-board charger (OBC)", def: "The charger inside the car that converts AC to DC. Its rating sets the maximum AC charging speed." },
  { term: "Range anxiety", def: "Worry about running out of charge before reaching a charger — reduced by dense highway networks and route-planning apps.", link: "/highway-ev-charging" },
  { term: "RFID card", def: "A contactless card linked to your Relux account; tap it on the charger to start a session.", link: "/how-to-charge" },
  { term: "Revenue share", def: "An arrangement where a site host earns a share of the charging income generated at its location, as in Relux's Zero Investment model.", link: "/business/zero-investment" },
  { term: "Sanctioned load", def: "The maximum power (kW or kVA) your electricity connection is approved for. A DC fast-charging station usually needs a higher sanctioned load or a dedicated connection." },
  { term: "SoC (State of Charge)", def: "How full the battery is, as a percentage. Charging times are usually quoted between two SoC levels, such as 10–80%." },
  { term: "ToD (Time-of-Day) tariff", def: "An electricity tariff that changes by time of day. In Tamil Nadu, EV charging stations pay less during solar hours (about 9 AM–4 PM) than at peak times.", link: "/tamil-nadu-ev-policy" },
  { term: "Type 2", def: "The standard AC charging connector for electric cars in India, used by home wall-boxes and public AC chargers.", link: "/guides/ev-charger-types-india" },
  { term: "UBC (Unified Bharat e-Charge)", def: "An interoperable national EV charging network protocol that lets drivers discover, book and pay (including by UPI) across operators.", link: "/unified-bharat-echarge" },
  { term: "Zero Investment hosting", def: "A Relux model where a landowner or business provides the space while Relux funds, installs, owns and maintains the station and shares revenue.", link: "/business/zero-investment" },
];

export default function GlossaryPage() {
  const sorted = [...TERMS].sort((a, b) => a.term.localeCompare(b.term));
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "DefinedTermSet",
        "@id": `${URL}#glossary`,
        name: "EV charging glossary",
        url: URL,
        publisher: { "@id": ORG_ID },
        hasDefinedTerm: sorted.map((t) => ({
          "@type": "DefinedTerm",
          "@id": `${URL}#${slugify(t.term)}`,
          name: t.term,
          description: t.def,
          inDefinedTermSet: `${URL}#glossary`,
        })),
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "EV charging glossary", url: URL },
      ]),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Reference"
        title="EV charging"
        highlight="glossary"
        intro="EV charging terms in plain English — from kW and kWh to CCS2, OCPP and time-of-day tariffs."
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Glossary", href: "/glossary" },
        ]}
      />
      <Band title="A–Z">
        <nav aria-label="Glossary terms" className="flex flex-wrap gap-2 mb-10">
          {sorted.map((t) => (
            <a key={t.term} href={`#${slugify(t.term)}`} className="px-3 py-1.5 rounded-full border border-black/10 text-sm font-bold text-zinc-700 hover:border-[#00b14f]">
              {t.term}
            </a>
          ))}
        </nav>
        <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sorted.map((t) => (
            <div key={t.term} id={slugify(t.term)} className="rounded-2xl border border-black/10 p-5 scroll-mt-28">
              <dt className="font-black text-black text-lg">{t.term}</dt>
              <dd className="text-zinc-700 text-sm leading-relaxed mt-2">
                {t.def}
                {t.link && (
                  <>
                    {" "}
                    <a href={t.link} className="text-[#00964a] font-bold hover:underline">Learn more →</a>
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </Band>
      <Band tone="dark" title="Guides">
        <div className="bg-white rounded-3xl p-6">
          <LinkList links={[{ href: "/guides/ev-charger-types-india", label: "EV charger & connector types" }, { href: "/how-to-charge", label: "How to charge at Relux" }, { href: "/tools/charging-time-calculator", label: "Charging time calculator" }]} />
        </div>
      </Band>
      <CtaBand title="Ready to charge?" text="Find a Relux DC fast charger near you." primary={{ label: "Open the station map", href: "/locations" }} />
    </main>
  );
}
