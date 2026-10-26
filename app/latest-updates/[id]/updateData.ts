import { BASE_URL } from "@/app/ui/baceurl";

// Shared by the static page (build-time data, metadata) and the client view (refresh in the browser).

export interface UpdateItem {
  alt_text?: string;
  id: string | number;
  title: string;
  category: string;
  excerpt?: string | null;
  content?: string | null;
  image?: string | null;
  link?: string | null;
  date?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export const FALLBACK_UPDATES: Record<string, UpdateItem> = {
  "art-feat": {
    id: "art-feat",
    category: "EV CHARGING",
    title: "The Future of EV Charging in India",
    excerpt:
      "From smart stations to a cleaner planet — explore how EV charging is shaping a sustainable future.",
    content: `As India accelerates toward an electric future, the demand for fast, reliable, and accessible EV charging infrastructure is growing at an unprecedented rate. Relux Electric is at the forefront of this green transition, deploying next-generation DC fast charging hubs and smart AC charging stations across highways and urban centres.

Our vision goes beyond simply installing chargers — we are building integrated energy hubs powered by solar renewable power, intelligent load-balancing software, and seamless mobile app connectivity. EV drivers can now locate stations, reserve charging slots, monitor state-of-charge, and complete contactless digital payments in seconds.

With over 100+ charging stations and rapidly expanding corridors across Tamil Nadu, Karnataka, and Kerala, Relux continues to bridge the gap between range anxiety and sustainable highway travel.`,
    date: "12 Oct 2026",
    image: "/media/blogs/Super_Hub.jpg",
    link: "/activity-hub/blogs",
  },
  "up-1": {
    id: "up-1",
    category: "FRANCHISE OPENINGS",
    title: "Relux Franchise Now Open in Coimbatore",
    excerpt: "Relux opens new high-speed EV charging franchise hub in Coimbatore.",
    content: `Relux Electric is excited to announce the grand opening of our latest franchise charging hub in Coimbatore, Tamil Nadu's industrial epicenter. Located strategically along key transportation corridors, this new hub features multiple ultra-fast DC fast chargers capable of replenishing battery levels from 10% to 80% in under 30 minutes.

This franchise model represents our commitment to empowering local entrepreneurs and business owners with turn-key, high-yield EV charging solutions. Our franchise partners receive end-to-end technical assistance, site planning, regulatory approvals, hardware installation, and round-the-clock remote network monitoring.`,
    date: "12 Oct 2026",
    image: "/franchise/120 kW.webp",
    link: "/business/franchise",
  },
  "up-2": {
    id: "up-2",
    category: "EVENTS",
    title: "Relux EV Expo 2026 - A Grand Success",
    excerpt: "Highlights and announcements from the annual Relux EV Expo.",
    content: `The Relux EV Expo 2026 concluded with unprecedented participation from EV manufacturers, fleet operators, franchise investors, and clean mobility enthusiasts. The event showcased Relux's latest 240kW ultra-high-power DC fast charging dispensers, proprietary dynamic power-sharing architecture, and solar-coupled battery energy storage solutions.

Key keynote sessions highlighted the commercial viability of EV charging infrastructure in tier-1 and tier-2 cities, along with comprehensive case studies on ROI and station uptime maintenance.`,
    date: "08 Oct 2026",
    image: "/about/relux_website_img.webp",
    link: "/activity-hub/blogs",
  },
  "up-3": {
    id: "up-3",
    category: "BRANCH OPENINGS",
    title: "New Branch Opening - Tiruppur",
    excerpt: "Expanding our high-capacity charging network with a brand new branch in Tiruppur.",
    content: `Relux Electric continues its state-wide expansion with the inauguration of a brand-new high-capacity charging station in Tiruppur. As a vital textile manufacturing center with high interstate commercial transit, this branch fulfills a critical need for continuous, high-speed charging.

The station operates 24/7 with dedicated customer amenities, illuminated bays, CCTV security, and multiple DC charging guns compatible with all CCS2 electric cars and commercial fleets.`,
    date: "04 Oct 2026",
    image: "/images/relux-electric-tamilnadu-banner.webp",
    link: "/locations",
  },
  "up-4": {
    id: "up-4",
    category: "ANNOUNCEMENTS",
    title: "Relux Partners with Tamil Nadu Government",
    excerpt: "Strategic partnership to install EV charging stations across corridors.",
    content: `In a landmark development for public charging infrastructure, Relux Electric has formalized a strategic partnership with the Tamil Nadu State Transport authorities to install dedicated EV charging corridors along state highways and municipal hubs.

This public-private collaboration aims to ensure that no electric vehicle driver travels more than 40 km without encountering a certified Relux fast charger.`,
    date: "29 Sep 2026",
    image: "/media/zero_land_photos/Relux.jpg.jpeg",
    link: "/activity-hub/blogs",
  },
  "up-5": {
    id: "up-5",
    category: "NETWORK UPDATES",
    title: "EV Charging Network Crosses 100+ Stations",
    excerpt: "Fast-charging stations milestone reached across South India.",
    content: `Relux Electric has officially crossed the milestone of 100+ active EV charging hubs across South India. With an average network uptime of 99.4%, our stations continue to set the industry standard for charger availability, speed, and reliability.

We thank our station hosts, franchise partners, and the entire EV community for trusting Relux as their preferred charging network.`,
    date: "25 Sep 2026",
    image: "/media/blogs/Super_Hub.jpg",
    link: "/locations",
  },
};

export const getArticleImage = (img?: string | null) => {
  if (!img) return "/blog/blog_img.webp";
  if (img.startsWith("http://") || img.startsWith("https://")) return img;
  if (img.startsWith("/images/") || img.startsWith("/about/") || img.startsWith("/franchise/")) return img;
  const clean = img.startsWith("/") ? img : `/${img}`;
  const finalPath = clean.startsWith("/media/") ? clean : `/media${clean}`;
  return `${BASE_URL}${finalPath}`;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type RawUpdate = Record<string, any>;

export function formatUpdate(raw: RawUpdate, link?: string): UpdateItem {
  return {
    id: raw.id,
    title: raw.title,
    category: (raw.category || "ANNOUNCEMENTS").toUpperCase(),
    excerpt: raw.excerpt || "",
    content: raw.content || raw.excerpt || "",
    image: getArticleImage(raw.image_url || raw.image),
    alt_text: raw.alt_text || undefined,
    link: link ?? (raw.link || "/activity-hub/blogs"),
    date:
      raw.date_formatted ||
      (raw.created_at
        ? new Date(raw.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
        : ""),
    created_at: raw.created_at,
    updated_at: raw.updated_at,
  };
}

// Picks the update for an id plus up to three others for the sidebar, from the backend list or the built-in fallbacks.
export function pickUpdates(updateId: string, list: RawUpdate[]) {
  const backendItem = list.find((item) => String(item.id) === String(updateId));
  const update = backendItem
    ? formatUpdate(backendItem)
    : FALLBACK_UPDATES[updateId] || Object.values(FALLBACK_UPDATES)[0] || null;
  const recent: UpdateItem[] = list.length
    ? list
        .filter((item) => String(item.id) !== String(updateId))
        .slice(0, 3)
        .map((item) => formatUpdate(item, `/latest-updates/${item.id}`))
    : Object.values(FALLBACK_UPDATES)
        .filter((item) => String(item.id) !== String(updateId))
        .slice(0, 3)
        .map((item) => ({ ...item, link: `/latest-updates/${item.id}` }));
  return { update, recent };
}
