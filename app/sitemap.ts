import type { MetadataRoute } from "next";
import { BASE_URL } from "@/app/ui/baceurl";
import { CITIES, CORRIDORS, MIN_STATIONS_PER_PAGE, ROUTES, loadGeoStations, localityPages, stationsNearCity, stationsOnCorridor } from "@/app/ui/geo";
import { HOST_VENUES } from "@/app/ui/hostVenues";
import { EV_MODELS } from "@/app/ui/evModels";

export const dynamic = "force-static";

interface BlogPost {
  id?: number | string;
  slug: string;
  title?: string;
  created_at?: string;
  updated_at?: string;
  is_published?: boolean;
}

interface Location {
  name: string;
  city: string;
  created_at?: string;
  is_active?: boolean;
  photos?: { url: string }[];
}

function generateLocationSlug(name: string, city: string): string {
  const combined = `${name}-${city}`;
  return combined
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

type PaginatedResponse<T> = {
  next?: string | null;
  results?: T[];
};

function getApiItems<T>(data: unknown): T[] {
  if (Array.isArray(data)) {
    return data as T[];
  }

  if (data && typeof data === "object") {
    const paginated = data as PaginatedResponse<T>;
    return Array.isArray(paginated.results) ? paginated.results : [];
  }

  return [];
}

async function fetchAllApiItems<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  let url: string | null = new URL(path, BASE_URL).toString();

  while (url) {
    const currentUrl = url;
    const response: Response = await fetch(currentUrl, { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`Failed to fetch ${currentUrl}: ${response.status}`);
    }

    const data = await response.json();
    items.push(...getApiItems<T>(data));
    url =
      data && typeof data === "object" && "next" in data && typeof data.next === "string"
        ? new URL(data.next, BASE_URL).toString()
        : null;
  }

  return items;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://reluxelectric.com";

  // Static routes configuration
  const staticRoutes = [
    "",
    "/about",
    "/contact",
    "/locations",
    "/faq",
    "/business",
    "/business/franchise",
    "/business/zero-investment",
    "/business/caas",
    "/business/service",
    "/business/refundable-franchise",
    "/business/fleet-charging",
    "/business/compare",
    "/ev-charging-station-cost",
    "/highway-ev-charging",
    "/ev-charging-stations",
    "/business/dealership",
    "/solar-ev-charging-station",
    "/franchise-verification",
    "/how-to-charge",
    "/app",
    "/pricing",
    "/charge",
    "/tools/charging-time-calculator",
    "/tools/ev-savings-calculator",
    "/tamil-nadu-ev-policy",
    "/guides/ev-charger-types-india",
    "/glossary",
    "/impact",
    "/activity-hub",
    "/activity-hub/blogs",
    "/activity-hub/videos",
    "/site-map",
  ];

  // No lastModified on static routes: stamping every build as "changed" teaches Google to ignore our lastmod.
  const sitemapEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : /^\/(business|ev-charging|highway-ev-charging|charge|tools|pricing|tamil-nadu-ev-policy|how-to-charge)/.test(route) ? 0.8 : 0.5,
  }));

  // Fetch dynamic blog routes from backend API
  try {
    const blogs = await fetchAllApiItems<BlogPost>("/api/blogs/");
    const blogEntries = blogs.filter((blog) => blog.is_published !== false).map((blog) => {
      const slug = blog.slug && blog.slug.trim()
        ? blog.slug.trim()
        : (blog.title
            ? blog.title
                .toLowerCase()
                .trim()
                .replace(/[^\w\s-]/g, "")
                .replace(/[\s_-]+/g, "-")
                .replace(/^-+|-+$/g, "")
            : blog.id);

      return {
        url: `${baseUrl}/activity-hub/blogs/${slug}`,
        lastModified: blog.updated_at || blog.created_at ? new Date((blog.updated_at || blog.created_at)!) : undefined,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      };
    });
    sitemapEntries.push(...blogEntries);
  } catch (error) {
    console.error(
      "Warning: Failed to fetch blogs for sitemap, falling back to static routes only.",
      error
    );
  }



  // Fetch dynamic location routes from backend API
  try {
    const locations = await fetchAllApiItems<Location>("/api/locations/");
    const locationEntries = locations
      .filter((loc) => loc.name && loc.city && loc.is_active !== false)
      .map((loc) => ({
        url: `${baseUrl}/locations/${generateLocationSlug(loc.name, loc.city)}`,
        lastModified: loc.created_at ? new Date(loc.created_at) : undefined,
        // Image sitemap entries for uploaded station photos (Google Images / Maps discovery).
        images: loc.photos?.length ? loc.photos.map((p) => p.url) : undefined,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }));
    sitemapEntries.push(...locationEntries);
  } catch (error) {
    console.error(
      "Warning: Failed to fetch locations for sitemap, falling back to static routes only.",
      error
    );
  }

  // Corridor and city landing pages: same rule as their generateStaticParams (only pages with enough stations exist).
  const geoStations = await loadGeoStations();
  for (const c of CORRIDORS) {
    if (stationsOnCorridor(geoStations, c).length >= MIN_STATIONS_PER_PAGE) {
      sitemapEntries.push({ url: `${baseUrl}/highway-ev-charging/${c.slug}`, changeFrequency: "weekly", priority: 0.8 });
    }
  }
  for (const c of CITIES) {
    if (stationsNearCity(geoStations, c).length >= MIN_STATIONS_PER_PAGE) {
      sitemapEntries.push({ url: `${baseUrl}/ev-charging-stations/${c.slug}`, changeFrequency: "weekly", priority: 0.8 });
    }
  }

  for (const page of localityPages(geoStations)) {
    sitemapEntries.push({ url: `${baseUrl}/ev-charging-near/${page.locality.slug}`, changeFrequency: "weekly", priority: 0.7 });
  }
  sitemapEntries.push({ url: `${baseUrl}/host`, changeFrequency: "monthly", priority: 0.8 });
  for (const v of HOST_VENUES) sitemapEntries.push({ url: `${baseUrl}/host/${v.slug}`, changeFrequency: "monthly", priority: 0.7 });
  for (const m of EV_MODELS) sitemapEntries.push({ url: `${baseUrl}/charge/${m.slug}`, changeFrequency: "monthly", priority: 0.7 });
  for (const r of ROUTES) sitemapEntries.push({ url: `${baseUrl}/route/${r.slug}`, changeFrequency: "weekly", priority: 0.7 });
  for (const seg of ["electric-bus", "cab-fleets", "logistics-trucks"]) {
    sitemapEntries.push({ url: `${baseUrl}/business/fleet-charging/${seg}`, changeFrequency: "monthly", priority: 0.7 });
  }

  return sitemapEntries;
}
