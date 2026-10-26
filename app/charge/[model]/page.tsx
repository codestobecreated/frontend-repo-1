import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, faqJsonLd, fitTitle, fitDescription } from "@/app/ui/seo";
import { EV_MODELS, RELUX_DC_KW, RELUX_TARIFF_PER_KWH, estimateDcMinutes, sessionKwh } from "@/app/ui/evModels";
import { Band, CtaBand, Faq, JsonLd, LandingHero, LinkList, Table } from "@/app/ui/landing";

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = { params: Promise<{ model: string }> };

export function generateStaticParams() {
  return EV_MODELS.map((m) => ({ model: m.slug }));
}

const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { model } = await params;
  const m = EV_MODELS.find((x) => x.slug === model);
  if (!m) return {};
  const v = m.variants[m.variants.length - 1];
  const url = `${SITE_URL}/charge/${m.slug}`;
  const title = fitTitle(`${m.brand} ${m.model} Charging Time & Cost | Relux`);
  const description = fitDescription(`${m.brand} ${m.model}: ${v.dcClaim}. Charging time on 30–240 kW DC chargers and where to charge with Relux.`);
  return {
    title,
    description,
    keywords: [`${m.model} charging time`, `${m.model} fast charging`, `${m.model} charging cost`, `${m.brand} ${m.model} DC charger`, `${m.model} charging station near me`, `${m.model} battery kWh`],
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "Relux Electric", images: [OG_IMAGE_URL] },
  };
}

export default async function CarChargingPage({ params }: Props) {
  const { model } = await params;
  const m = EV_MODELS.find((x) => x.slug === model);
  if (!m) notFound();
  const url = `${SITE_URL}/charge/${m.slug}`;
  const name = `${m.brand} ${m.model}`;
  const main = m.variants[m.variants.length - 1];
  const others = EV_MODELS.filter((x) => x.slug !== m.slug && x.brand === m.brand).concat(EV_MODELS.filter((x) => x.brand !== m.brand)).slice(0, 6);

  const costLine = m.variants
    .map((v) => `${v.name}: about ${rupees(sessionKwh(v) * RELUX_TARIFF_PER_KWH)} for 10–80% (${sessionKwh(v).toFixed(1)} kWh)`)
    .join("; ");
  const est60 = estimateDcMinutes(main, 60);

  const faqs = [
    {
      q: `How long does the ${name} take to charge on a fast charger?`,
      a: `${m.brand} quotes ${m.variants.map((v) => `${v.name}: ${v.dcClaim}`).join("; ")}.${est60 ? ` On a 60 kW Relux DC charger, expect roughly ${est60} minutes for 10–80% on the ${main.name} version (estimate).` : ""}`,
    },
    {
      q: `How much does it cost to charge the ${name} at a public fast charger?`,
      a: `At an indicative ₹${RELUX_TARIFF_PER_KWH} per kWh: ${costLine}. The exact tariff for each station is shown in the Relux Electric app before you start.`,
    },
    {
      q: `Can I charge the ${name} at Relux Electric stations?`,
      a: `Yes. The ${name} uses ${m.connector}. Relux DC fast chargers have CCS2 connectors, and some locations also have Type 2 AC chargers.`,
    },
    {
      q: `What is the battery size and range of the ${name}?`,
      a: m.variants.map((v) => `${v.name}: ${v.batteryKwh} kWh, ${v.rangeKm} km (${v.rangeCycle})`).join("; ") + ".",
    },
    {
      q: `Will a 120 kW or 240 kW charger charge the ${name} faster than 60 kW?`,
      a: m.variants.some((v) => v.maxDcKw)
        ? `Only up to the car's own limit. The ${name} accepts up to ${m.variants.filter((v) => v.maxDcKw).map((v) => `${v.maxDcKw} kW (${v.name})`).join(", ")}, so a more powerful charger helps only until that peak is reached.`
        : `${m.brand} states the charger power needed for the quickest time rather than the car's peak; a higher-power charger helps up to the car's limit.`,
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${name} charging time and cost`,
        publisher: { "@id": ORG_ID },
        about: {
          "@type": "Car",
          name,
          brand: { "@type": "Brand", name: m.brand },
          fuelType: "Electric",
        },
        citation: m.sources,
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "EV charging by car", url: `${SITE_URL}/charge` },
        { name, url },
      ]),
      faqJsonLd(`${url}#faq`, faqs),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow={`${m.brand} · EV charging guide`}
        title={`${name}`}
        highlight="charging time & cost"
        intro={`${main.dcClaim} (manufacturer claim). Here's how long the ${name} takes on 30–240 kW DC fast chargers, what a charge costs and where to charge it.`}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "EV charging by car", href: "/charge" },
          { name, href: `/charge/${m.slug}` },
        ]}
        cta={{ label: "Find a fast charger", href: "/locations" }}
      />

      <Band title={`${name} battery & charging specs`} lead="Manufacturer figures. Range cycles differ between brands, so compare like with like.">
        <Table
          head={["Version", "Battery", "Max DC power", "Official DC charging claim", "AC charging", "Range"]}
          rows={m.variants.map((v) => [
            v.name,
            `${v.batteryKwh} kWh`,
            v.maxDcKw ? `${v.maxDcKw} kW` : "Not stated",
            v.dcClaim,
            v.acKw ? `${v.acKw} kW${v.acClaim ? ` — ${v.acClaim}` : ""}` : "—",
            `${v.rangeKm} km (${v.rangeCycle})`,
          ])}
        />
        {m.note && <p className="text-xs text-zinc-500 mt-3">{m.note}</p>}
      </Band>

      <Band
        tone="dark"
        title={`Charging the ${name} on Relux chargers`}
        lead={`Estimated 10–80% time by charger power, and cost at the indicative ₹${RELUX_TARIFF_PER_KWH}/kWh tariff. Estimates assume the car averages about 80% of the lower of the charger's and the car's peak power; real times vary with battery temperature and state of charge.`}
      >
        <div className="overflow-x-auto rounded-3xl border border-white/10">
          <table className="w-full text-left text-sm text-white">
            <thead className="bg-[#1a1c23]">
              <tr>
                <th scope="col" className="px-4 py-3 font-black">Version</th>
                {RELUX_DC_KW.map((kw) => (
                  <th key={kw} scope="col" className="px-4 py-3 font-black whitespace-nowrap">{kw} kW DC</th>
                ))}
                <th scope="col" className="px-4 py-3 font-black whitespace-nowrap">Cost 10–80%</th>
              </tr>
            </thead>
            <tbody>
              {m.variants.map((v) => (
                <tr key={v.name} className="border-t border-white/10">
                  <td className="px-4 py-3 font-bold">{v.name}</td>
                  {RELUX_DC_KW.map((kw) => {
                    const min = estimateDcMinutes(v, kw);
                    return <td key={kw} className="px-4 py-3 text-white/80">{min ? `~${min} min` : "—"}</td>;
                  })}
                  <td className="px-4 py-3 text-[#00b14f] font-bold">{rupees(sessionKwh(v) * RELUX_TARIFF_PER_KWH)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {m.variants.some((v) => !v.maxDcKw) && (
          <p className="text-xs text-white/50 mt-3">&quot;—&quot; where {m.brand} doesn&apos;t publish the car&apos;s peak DC power; use the official claim above.</p>
        )}
        {main.kmPerKwh && (
          <p className="text-sm text-white/70 mt-6">
            At Autocar India&apos;s tested {main.kmPerKwh} km/kWh, the {main.name} {name} costs about{" "}
            <strong className="text-white">₹{(RELUX_TARIFF_PER_KWH / main.kmPerKwh).toFixed(2)} per km</strong> on a Relux fast charger.
          </p>
        )}
      </Band>

      <Band title="Frequently asked questions">
        <Faq faqs={faqs} />
      </Band>

      <Band title="Sources & tools">
        <ul className="space-y-2 text-sm mb-10">
          {m.sources.map((s) => (
            <li key={s}>
              <a href={s} target="_blank" rel="noopener noreferrer" className="text-[#00964a] font-bold hover:underline break-all">{s}</a>
            </li>
          ))}
        </ul>
        <LinkList
          links={[
            { href: "/tools/charging-time-calculator", label: "Charging time calculator" },
            { href: "/tools/ev-savings-calculator", label: "EV vs petrol savings calculator" },
            { href: "/highway-ev-charging", label: "Highway charging stops" },
            ...others.slice(0, 3).map((o) => ({ href: `/charge/${o.slug}`, label: `${o.brand} ${o.model} charging` })),
          ]}
        />
      </Band>

      <CtaBand
        title={`Charge your ${m.model} with Relux`}
        text="CCS2 DC fast chargers across Tamil Nadu and South India, open 24x7 at most stations."
        primary={{ label: "Open the station map", href: "/locations" }}
        secondary={{ label: "How to charge", href: "/how-to-charge" }}
      />
    </main>
  );
}
