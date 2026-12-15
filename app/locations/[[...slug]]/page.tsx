import type { Metadata } from "next";
import LocationMap from "../include/locationmap";
import { BASE_URL, SITE_URL } from "@/app/ui/baceurl";
import { ORG_ID, absoluteMediaUrl, breadcrumbJsonLd, faqJsonLd, fetchApiList, jsonLdHtml, locationSlug, fitTitle, fitDescription } from "@/app/ui/seo";
import LocationDetailClient, { type Station } from "../include/LocationDetailClient";
import { faqsList } from "../include/stationData";
import { highwayOf, topicsFor } from "@/app/ui/pageIndex";

export const dynamic = "force-static";
export const dynamicParams = false;

const generateSlug = (name: string, city: string) => {
  const combined = `${name}-${city}`;
  return combined
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  const paths = [{ slug: [] as string[] }];

  try {
    const res = await fetch(`${BASE_URL}/api/locations/`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        data.forEach((station: any) => {
          if (station.name && station.city) {
            const s = generateSlug(station.name, station.city);
            paths.push({ slug: [s] });
          }
        });
      }
    }
  } catch (e) {
    console.error("Failed to generate static params for locations:", e);
  }

  // A build without station pages would deploy a site that 404s every /locations/<slug> URL Google has indexed.
  // Fail loudly instead; set ALLOW_EMPTY_LOCATIONS=1 only for local builds without a backend.
  if (paths.length === 1 && process.env.ALLOW_EMPTY_LOCATIONS !== "1") {
    throw new Error(`No locations fetched from ${BASE_URL}/api/locations/ — is the backend reachable? (ALLOW_EMPTY_LOCATIONS=1 to skip)`);
  }

  return paths;
}

type Props = {
  params: Promise<{ slug?: string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const slugArray = resolvedParams?.slug || [];
  const slugPath = slugArray.join("/");

  const baseUrl = SITE_URL;
  const canonicalUrl = slugPath
    ? `${baseUrl}/locations/${slugPath}`
    : `${baseUrl}/locations`;

  let title = "EV Charging Stations Near You & on Highways | Relux Electric";
  let description =
    "Find Relux DC fast EV charging stations near you in Chennai, Tamil Nadu and on highway toll plazas. 24x7 CCS2 chargers with map and directions.";
  let keywords = [
    ...topicsFor("/locations"),
    "EV charging station near me",
    "Relux charging stations map",
    "locate EV charger India",
    "DC fast charger locations",
  ];
  // Station photo when the admin has one, else the /locations card (file-based OG is not inherited once openGraph is set here)
  let image = `${SITE_URL}/locations/opengraph-image.png`;

  if (slugPath) {
    const formattedName = slugPath
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
    title = `${formattedName} EV Charging Station | Relux Electric`;
    description = `Find and charge at ${formattedName} EV charging station location. Fast DC & AC chargers available by Relux Electric.`;
    
    // Fetch real SEO data from API if available
    try {
      const res = await fetch(`${BASE_URL}/api/locations/`, { cache: 'no-store' });
      if (res.ok) {
        const locations = await res.json();
        const matchedLoc = locations.find((loc: any) => {
           const s = loc.name && loc.city ? `${loc.name}-${loc.city}`.toLowerCase().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "") : null;
           return s === slugPath;
        });
        if (matchedLoc) {
           const city = matchedLoc.city.charAt(0).toUpperCase() + matchedLoc.city.slice(1);
           const where = [city, matchedLoc.state].filter(Boolean).join(", ");
           const highway = highwayOf(matchedLoc.name, matchedLoc.address || "");
           // Google truncates titles around 60–65 characters; fall back to shorter forms for long station names.
           const tag = highway && !/toll|highway|hwy/i.test(matchedLoc.name) ? " (Highway)" : "";
           title = [
             `${matchedLoc.name} EV Charging Station, ${city}${tag} | Relux Electric`,
             `${matchedLoc.name} EV Charging, ${city}${tag} | Relux`,
             `${matchedLoc.name} EV Charging | Relux`,
           ].find((t) => t.length <= 60) ?? `${matchedLoc.name} | Relux EV Charging`;
           description = [
             `Relux Electric DC fast EV charging at ${matchedLoc.name}, ${where}${highway ? ` on ${highway}` : ""}.`,
             matchedLoc.charger_connector ? `${matchedLoc.charger_count || ""} ${matchedLoc.charger_connector} charger${matchedLoc.charger_count === 1 ? "" : "s"}${matchedLoc.charger_power ? ` (${matchedLoc.charger_power})` : ""}.`.trim() : "",
             matchedLoc.operating_hours ? `${matchedLoc.operating_hours}.` : "",
             "Directions and live status in the Relux app.",
           ].filter(Boolean).join(" ");
           keywords = [`EV charging station ${city}`, `EV charging near ${matchedLoc.name}`, `${matchedLoc.charger_connector || "CCS2"} fast charger ${city}`, "Relux Electric charging station", ...(highway ? [`highway EV charging ${highway}`] : [])];
           image = absoluteMediaUrl(matchedLoc.image) || image;
           if (matchedLoc.seo_title) title = matchedLoc.seo_title;
           if (matchedLoc.meta_description) description = matchedLoc.meta_description;
           if (matchedLoc.seo_keywords) {
              keywords = matchedLoc.seo_keywords.split(",").map((k: string) => k.trim());
           }
        }
      }
    } catch (e) {
      console.error("Failed to fetch location SEO data:", e);
    }
  }

  // Backend seo_title / meta_description can be any length: keep the search snippet within limits
  title = fitTitle(title);
  description = fitDescription(description);

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Relux Electric",
      images: [{ url: image }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

// The API's avg_rating/total_reviews/google_rating fields default to 4.8 / 127 placeholders; keep them out of the page HTML.
function withoutPlaceholderRatings(station: Station): Station {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { avg_rating, total_reviews, google_rating, google_reviews_count, ...rest } = station;
  return rest;
}

// Station fields the map/list (include/locationmap.tsx) reads. Everything else the API sends (FAQ, about text,
// SEO title/keywords/description, ...) is only needed for this page's schema and meta, so it is not copied into
// the HTML as map props (~286 KB). The map also re-fetches /api/locations/ in the browser after loading.
// avg_rating / total_reviews are left out on purpose: they are API placeholders (see withoutPlaceholderRatings).
const MAP_STATION_FIELDS = [
  "id", "name", "address", "city", "country", "latitude", "longitude", "status", "facilities", "image",
  "charger_connector", "charger_power", "charger_count", "google_map_url", "google_business_url",
  "google_place_id", "reviews", "created_at",
] as const;

function forMap(station: Station) {
  const out: Record<string, unknown> = {};
  for (const key of MAP_STATION_FIELDS) {
    const value = (station as unknown as Record<string, unknown>)[key];
    if (value !== undefined) out[key] = value;
  }
  return out;
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Ratings are emitted only from real on-site reviews; the API's default avg_rating/total_reviews are placeholders.
function stationJsonLd(station: Station, slug: string) {
  const url = `${SITE_URL}/locations/${slug}`;
  const reviews = station.reviews ?? [];
  const lat = parseFloat(station.latitude);
  const lng = parseFloat(station.longitude);
  const is24x7 = !station.operating_hours || /24\s*x\s*7/i.test(station.operating_hours);
  const connectors = [station.charger_connector, station.charger_power].filter(Boolean).join(" · ");

  let backendFaq: unknown = null;
  if (station.faq_schema) {
    try {
      backendFaq = JSON.parse(station.faq_schema);
    } catch {
      backendFaq = null;
    }
  }

  const graph: Record<string, unknown>[] = [
    {
      "@type": "AutomotiveBusiness",
      "@id": `${url}#station`,
      name: `${station.name} - Relux Electric EV Charging Station`,
      description:
        station.about_text ||
        `Relux Electric EV charging station at ${station.name}, ${station.city}${station.state ? `, ${station.state}` : ""}${highwayOf(station.name, station.address) ? ` on ${highwayOf(station.name, station.address)}` : ""}. ${station.charger_count || ""} ${connectors} DC fast charging.`.replace(/\s+/g, " ").trim(),
      url,
      image: station.photos?.length
        ? station.photos.map((photo) => ({
            "@type": "ImageObject",
            contentUrl: photo.url,
            caption: photo.caption || `Relux EV charging station at ${station.name}, ${station.city}`,
          }))
        : absoluteMediaUrl(station.image),
      telephone: "+91-9884866993",
      priceRange: station.pricing_text || undefined,
      brand: { "@id": ORG_ID },
      parentOrganization: { "@id": ORG_ID },
      address: {
        "@type": "PostalAddress",
        streetAddress: station.address || station.name,
        addressLocality: station.city,
        addressRegion: station.state || undefined,
        postalCode: station.zip_code || undefined,
        addressCountry: "IN",
      },
      geo: Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
        ? { "@type": "GeoCoordinates", latitude: lat, longitude: lng }
        : undefined,
      hasMap: station.google_map_url || undefined,
      openingHoursSpecification: is24x7
        ? { "@type": "OpeningHoursSpecification", dayOfWeek: DAYS, opens: "00:00", closes: "23:59" }
        : undefined,
      amenityFeature: [
        ...(station.charger_connector
          ? [{ "@type": "LocationFeatureSpecification", name: `${station.charger_connector} connector`, value: true }]
          : []),
        ...(station.charger_power
          ? [{ "@type": "LocationFeatureSpecification", name: "Charger power", value: station.charger_power }]
          : []),
        ...(station.facilities ?? []).map((f) => ({ "@type": "LocationFeatureSpecification", name: f, value: true })),
      ],
      aggregateRating: reviews.length
        ? {
            "@type": "AggregateRating",
            ratingValue: (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1),
            reviewCount: reviews.length,
            bestRating: 5,
          }
        : undefined,
      review: reviews.length
        ? reviews.slice(0, 5).map((r) => ({
            "@type": "Review",
            author: { "@type": "Person", name: r.name },
            reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
            reviewBody: r.comment,
          }))
        : undefined,
    },
    breadcrumbJsonLd([
      { name: "Home", url: SITE_URL },
      { name: "Locations", url: `${SITE_URL}/locations` },
      { name: station.name, url },
    ]),
  ];
  if (!backendFaq) graph.push(faqJsonLd(`${url}#faq`, faqsList));

  return [{ "@context": "https://schema.org", "@graph": graph }, backendFaq].filter(Boolean);
}

export default async function LocationsPage({ params }: Props) {
  const resolvedParams = await params;
  const slugArray = resolvedParams?.slug || [];
  const hasSlug = slugArray.length > 0;

  if (hasSlug) {
    const slug = slugArray[0];
    const stations = await fetchApiList<Station>("/api/locations/");
    const station = stations.find((s) => s.name && s.city && locationSlug(s.name, s.city) === slug) ?? null;
    return (
      <>
        {station &&
          stationJsonLd(station, slug).map((schema, i) => (
            <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(schema) }} />
          ))}
        <LocationDetailClient initialStation={station && withoutPlaceholderRatings(station)} />
      </>
    );
  }

  // Hub: the station list is fetched at build time and rendered into the HTML (with a link per station),
  // so crawlers and AI bots see the network without JavaScript. The map/filters stay client-side.
  const stations = (await fetchApiList<Station>("/api/locations/")).filter((s) => s.name && s.city);
  const hubSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/locations#stations`,
        name: "Relux Electric EV charging stations in India",
        numberOfItems: stations.length,
        itemListElement: stations.map((s, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: `${s.name}, ${s.city}`,
          url: `${SITE_URL}/locations/${locationSlug(s.name, s.city)}`,
        })),
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Locations", url: `${SITE_URL}/locations` },
      ]),
    ],
  };

  return (
    <main
      className="fixed inset-0 top-0 bg-[#0a0a0a] overflow-hidden z-10 font-poppins"
      style={{ fontFamily: '"Poppins", "Poppins Fallback", var(--font-poppins), sans-serif' }}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(hubSchema) }} />
      <LocationMap stationCount={stations.length || undefined} initialStations={stations.map(forMap) as any} />
    </main>
  );
}
