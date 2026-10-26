import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, faqJsonLd, fitTitle, fitDescription } from "@/app/ui/seo";
import { HOST_VENUES } from "@/app/ui/hostVenues";
import { loadGeoStations } from "@/app/ui/geo";
import { Band, Cards, CtaBand, Faq, JsonLd, LandingHero, LinkList, StationGrid } from "@/app/ui/landing";

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = { params: Promise<{ venue: string }> };

export function generateStaticParams() {
  return HOST_VENUES.map((v) => ({ venue: v.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { venue } = await params;
  const v = HOST_VENUES.find((x) => x.slug === venue);
  if (!v) return {};
  const url = `${SITE_URL}/host/${v.slug}`;
  const short = v.name.replace(/ & service centres| & clinics| & IT parks| & universities| & fuel stations| & cafés/, "");
  const title = fitTitle(`EV Charger for ${short.replace(/\b[a-z]/g, (c) => c.toUpperCase())} | Relux`);
  const description = fitDescription(`Add an EV charging station at your ${v.short}: which charger to install, zero investment or franchise options, site needs and Relux examples.`);
  return {
    title,
    description,
    keywords: [`EV charger for ${v.name.toLowerCase()}`, `EV charging station at ${v.short}`, `${v.short} EV charging zero investment`, `install EV charger ${v.short} India`],
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "Relux Electric", images: [OG_IMAGE_URL] },
  };
}

export default async function HostVenuePage({ params }: Props) {
  const { venue } = await params;
  const v = HOST_VENUES.find((x) => x.slug === venue);
  if (!v) notFound();
  const url = `${SITE_URL}/host/${v.slug}`;
  const examples = (await loadGeoStations()).filter((s) => v.match.test(s.name));

  const faqs = [
    ...v.faqs,
    {
      q: `Does Relux already have chargers at ${v.name.toLowerCase()}?`,
      a: examples.length
        ? `Yes — ${examples.length} Relux station${examples.length > 1 ? "s are" : " is"} hosted at ${v.name.toLowerCase()}, including ${examples.slice(0, 4).map((s) => `${s.name} (${s.city})`).join(", ")}.`
        : `Not yet — your ${v.short} could be the first Relux host of its kind in your area.`,
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: `EV charging for ${v.name.toLowerCase()}`,
        serviceType: "EV charging station hosting and installation",
        description: v.why,
        provider: { "@id": ORG_ID },
        areaServed: { "@type": "Country", name: "India" },
        url,
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Host a charger", url: `${SITE_URL}/host` },
        { name: v.name, url },
      ]),
      faqJsonLd(`${url}#faq`, faqs),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Host a Relux charger"
        title="EV charging for"
        highlight={v.name.toLowerCase()}
        intro={`${v.dwell} ${v.why}`}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Host a charger", href: "/host" },
          { name: v.name, href: `/host/${v.slug}` },
        ]}
        cta={{ label: "Check your site", href: "/business/zero-investment" }}
      />

      <Band title="Which charger fits">
        <Cards items={v.chargers} />
        <p className="mt-6 text-zinc-700 font-medium max-w-3xl">{v.models}</p>
      </Band>

      <Band tone="dark" title={examples.length ? `${v.name} already hosting Relux chargers` : `Be the first ${v.short} on the Relux network`}>
        {examples.length ? (
          <StationGrid items={examples.map((s) => ({ station: s, note: s.city }))} />
        ) : (
          <p className="text-white/70 max-w-3xl">There are no Relux chargers at {v.name.toLowerCase()} yet. Early hosts get listed on the Relux app map and highway pages as soon as the charger goes live.</p>
        )}
      </Band>

      <Band title="What your site needs">
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-zinc-800 font-medium">
          {v.considerations.map((c) => (
            <li key={c} className="rounded-2xl border border-black/10 p-5">{c}</li>
          ))}
        </ul>
      </Band>

      <Band tone="dark" title="Frequently asked questions">
        <Faq faqs={faqs} tone="dark" />
      </Band>

      <Band title="Ways to host">
        <LinkList
          links={[
            { href: "/business/zero-investment", label: "Zero investment hosting", text: "Relux funds and runs it; you share revenue" },
            { href: "/business/caas", label: "Charger as a Service", text: "Lease the charger, keep the revenue" },
            { href: "/business/franchise", label: "Franchise", text: "Own the station from ₹10 lakh" },
            ...HOST_VENUES.filter((x) => x.slug !== v.slug).slice(0, 3).map((x) => ({ href: `/host/${x.slug}`, label: `EV charging for ${x.name.toLowerCase()}` })),
          ]}
        />
      </Band>

      <CtaBand
        title={`Add a charger at your ${v.short}`}
        text="Relux checks your power, parking and footfall, then recommends the right charger and model."
        primary={{ label: "Zero investment enquiry", href: "/business/zero-investment" }}
        secondary={{ label: "Call +91-9884866993", href: "tel:+919884866993" }}
      />
    </main>
  );
}
