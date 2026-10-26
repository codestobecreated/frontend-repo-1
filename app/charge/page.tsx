import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, breadcrumbJsonLd } from "@/app/ui/seo";
import { EV_MODELS, RELUX_TARIFF_PER_KWH, sessionKwh } from "@/app/ui/evModels";
import { Band, CtaBand, JsonLd, LandingHero, LinkList } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/charge`;
const TITLE = "EV Charging Time & Cost by Car Model in India | Relux";
const DESCRIPTION =
  "Charging time and cost for India's EVs – Tata Nexon EV, Punch EV, MG Windsor, Creta Electric, BYD and more – on 30–240 kW DC fast chargers.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["EV charging time by car", "electric car charging time India", "fast charging time Nexon EV", "EV charging cost per car", "which EV charges fastest in India"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};

export default function ChargeByCarHub() {
  const brands = [...new Set(EV_MODELS.map((m) => m.brand))];
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${URL}#webpage`,
        url: URL,
        name: "EV charging time and cost by car model",
        description: DESCRIPTION,
        publisher: { "@id": ORG_ID },
        hasPart: EV_MODELS.map((m) => ({ "@type": "WebPage", name: `${m.brand} ${m.model} charging`, url: `${URL}/${m.slug}` })),
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "EV charging by car", url: URL },
      ]),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="EV charging by car"
        title="How long does your EV take to"
        highlight="fast-charge?"
        intro="Find the estimated charging time for your vehicle."
        crumbs={[
          { name: "Home", href: "/" },
          { name: "EV charging by car", href: "/charge" },
        ]}
        cta={{ label: "Charging time calculator", href: "/tools/charging-time-calculator" }}
      />

      {brands.map((brand, i) => (
        <Band key={brand} tone={i % 2 ? "dark" : "light"} title={brand}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {EV_MODELS.filter((m) => m.brand === brand).map((m) => {
              const v = m.variants[m.variants.length - 1];
              return (
                <Link
                  key={m.slug}
                  href={`/charge/${m.slug}`}
                  className={`block rounded-3xl p-6 border transition-colors ${i % 2 ? "bg-[#1a1c23] border-white/10 hover:border-[#00b14f]/50" : "bg-zinc-50 border-black/10 hover:border-[#00b14f]"}`}
                >
                  <h2 className={`text-xl font-black ${i % 2 ? "text-white" : "text-black"}`}>{m.brand} {m.model}</h2>
                  <p className={`text-sm mt-2 ${i % 2 ? "text-white/60" : "text-zinc-600"}`}>
                    {m.variants.map((x) => `${x.batteryKwh} kWh`).join(" / ")} · {v.maxDcKw ? `up to ${v.maxDcKw} kW DC` : "DC fast charging"}
                  </p>
                  <p className={`text-sm mt-1 ${i % 2 ? "text-white/80" : "text-zinc-800"}`}>{v.dcClaim}</p>
                  <p className="text-[#00b14f] text-sm font-black mt-3">
                    10–80% ≈ ₹{Math.round(sessionKwh(v) * RELUX_TARIFF_PER_KWH).toLocaleString("en-IN")} →
                  </p>
                </Link>
              );
            })}
          </div>
        </Band>
      ))}

      <Band title="Tools">
        <LinkList
          links={[
            { href: "/tools/charging-time-calculator", label: "Charging time calculator" },
            { href: "/tools/ev-savings-calculator", label: "EV vs petrol savings" },
            { href: "/guides/ev-charger-types-india", label: "Charger & connector types" },
          ]}
        />
      </Band>

      <CtaBand
        title="Ready for a drive?"
        text="Find a CCS2 fast charger near you."
        primary={{ label: "Open the station map", href: "/locations" }}
        secondary={{ label: "Highway charging", href: "/highway-ev-charging" }}
      />
    </main>
  );
}
