import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, breadcrumbJsonLd } from "@/app/ui/seo";
import { HOST_VENUES } from "@/app/ui/hostVenues";
import { loadGeoStations } from "@/app/ui/geo";
import { Band, CtaBand, JsonLd, LandingHero, LinkList } from "@/app/ui/landing";

export const dynamic = "force-static";

const URL = `${SITE_URL}/host`;
const TITLE = "Host an EV Charging Station – Zero Investment | Relux";
const DESCRIPTION =
  "Host a Relux EV charging station at your hotel, restaurant, mall, hospital, office or fuel station – zero investment, CaaS or franchise.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["host EV charging station", "EV charger for business", "EV charging station for hotels", "EV charger for restaurants", "commercial EV charger installation"],
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Relux Electric"},
};

export default async function HostHubPage() {
  const stations = await loadGeoStations();
  const venues = HOST_VENUES.map((v) => ({ v, count: stations.filter((s) => v.match.test(s.name)).length }));
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${URL}#webpage`,
        url: URL,
        name: "Host a Relux EV charging station",
        description: DESCRIPTION,
        publisher: { "@id": ORG_ID },
        hasPart: HOST_VENUES.map((v) => ({ "@type": "WebPage", name: `EV charging for ${v.name.toLowerCase()}`, url: `${URL}/${v.slug}` })),
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Host a charger", url: URL },
      ]),
    ],
  };

  return (
    <main className="bg-black min-h-screen font-poppins">
      <JsonLd data={schema} />
      <LandingHero
        eyebrow="Host a charger"
        title="Turn your parking into an"
        highlight="EV charging stop"
        intro="Hotels, restaurants, malls, dealerships, hospitals, offices, colleges and fuel stations already host Relux chargers. Pick your type of site to see what fits."
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Host a charger", href: "/host" },
        ]}
        cta={{ label: "Zero investment enquiry", href: "/business/zero-investment" }}
      />
      <Band title="Choose your site type">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {venues.map(({ v, count }) => (
            <Link key={v.slug} href={`/host/${v.slug}`} className="block rounded-3xl border border-black/10 hover:border-[#00b14f] p-6 transition-colors">
              <h2 className="text-lg font-black text-black">{v.name}</h2>
              <p className="text-sm text-zinc-600 mt-2">{v.dwell}</p>
              <p className="text-[#00964a] text-sm font-black mt-3">{count ? `${count} Relux host${count > 1 ? "s" : ""} →` : "Be the first →"}</p>
            </Link>
          ))}
        </div>
      </Band>
      <Band tone="dark" title="Hosting options">
        <div className="bg-white rounded-3xl p-6">
          <LinkList
            links={[
              { href: "/business/zero-investment", label: "Zero investment", text: "Relux funds, installs and maintains; you earn a revenue share" },
              { href: "/business/caas", label: "Charger as a Service", text: "Lease the charger, keep the revenue, own it after the lease" },
              { href: "/business/compare", label: "Compare all models" },
            ]}
          />
        </div>
      </Band>
      <CtaBand title="Have parking and footfall?" text="Tell us about your site — Relux will assess power, access and demand." primary={{ label: "Contact Relux", href: "/contact" }} secondary={{ label: "Call +91-9884866993", href: "tel:+919884866993" }} />
    </main>
  );
}
