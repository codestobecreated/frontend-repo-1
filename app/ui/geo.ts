import { fetchApiList, locationSlug } from "@/app/ui/seo";
import { highwayOf } from "@/app/ui/pageIndex";

// Corridor and city landing pages are built from real station coordinates, so a page only lists stations
// that are actually on that highway / near that city, and pages without enough stations are not generated.

export type GeoStation = {
  id: string | number;
  name: string;
  city: string;
  state?: string;
  address?: string;
  latitude: string;
  longitude: string;
  status?: string;
  charger_connector?: string;
  charger_power?: string;
  charger_count?: number;
  operating_hours?: string;
  pricing_text?: string;
  google_map_url?: string;
};

type LatLng = [number, number];

export type Corridor = {
  slug: string;
  name: string;
  highway: string;
  route: string;
  towns: string[];
  // Matches the station's own address/name (via highwayOf) as well as the polyline below.
  label: RegExp;
  path: LatLng[];
};

export const CORRIDORS: Corridor[] = [
  {
    slug: "chennai-trichy",
    name: "Chennai–Trichy Highway",
    highway: "NH 32 / NH 38, GST Road",
    route: "Chennai → Chengalpattu → Tindivanam → Vikravandi → Villupuram → Ulundurpet → Perambalur → Trichy",
    towns: ["Chengalpattu", "Tindivanam", "Vikravandi", "Villupuram", "Ulundurpet", "Perambalur", "Trichy"],
    label: /Chennai–Trichy/i,
    path: [[12.905, 80.09], [12.69, 79.98], [12.23, 79.65], [12.04, 79.55], [11.94, 79.49], [11.69, 79.29], [11.23, 78.88], [10.8, 78.69]],
  },
  {
    slug: "chennai-bengaluru",
    name: "Chennai–Bengaluru Highway",
    highway: "NH 48",
    route: "Chennai → Sriperumbudur → Vellore → Ambur → Vaniyambadi → Krishnagiri → Hosur → Bengaluru",
    towns: ["Sriperumbudur", "Vellore", "Ambur", "Vaniyambadi", "Krishnagiri", "Hosur", "Bengaluru"],
    label: /Vaniyambadi/i,
    path: [[13.05, 80.1], [12.97, 79.95], [12.92, 79.13], [12.79, 78.71], [12.68, 78.62], [12.52, 78.21], [12.74, 77.83], [12.97, 77.59]],
  },
  {
    slug: "nh-44-krishnagiri-salem-namakkal",
    name: "NH 44 Krishnagiri–Salem–Namakkal",
    highway: "NH 44",
    route: "Hosur → Krishnagiri → Dharmapuri → Thoppur → Salem → Namakkal → Karur → Dindigul → Madurai",
    towns: ["Krishnagiri", "Dharmapuri", "Thoppur", "Salem", "Namakkal", "Karur", "Madurai"],
    label: /NH 44/i,
    path: [[12.74, 77.83], [12.52, 78.21], [12.13, 78.16], [11.94, 78.06], [11.66, 78.15], [11.22, 78.17], [10.96, 78.08], [10.36, 77.98], [9.93, 78.12]],
  },
  {
    slug: "salem-ulundurpet",
    name: "Salem–Ulundurpet Highway",
    highway: "NH 79",
    route: "Salem → Valapady → Attur → Chinnasalem → Kallakurichi → Ulundurpet",
    towns: ["Salem", "Valapady", "Attur", "Chinnasalem", "Kallakurichi", "Ulundurpet"],
    label: /Salem–Ulundurpettai|NH 79/i,
    path: [[11.66, 78.15], [11.65, 78.4], [11.6, 78.6], [11.63, 78.87], [11.74, 78.96], [11.69, 79.29]],
  },
  {
    slug: "ecr-chennai-puducherry",
    name: "East Coast Road (ECR) Chennai–Puducherry",
    highway: "ECR, SH 49",
    route: "Chennai → Kovalam → Mahabalipuram → Marakkanam → Kalapet → Puducherry → Cuddalore",
    towns: ["Kovalam", "Mahabalipuram", "Marakkanam", "Kalapet", "Puducherry", "Cuddalore"],
    label: /East Coast Road|SH 49/i,
    path: [[12.88, 80.25], [12.79, 80.25], [12.62, 80.19], [12.19, 79.95], [12.03, 79.85], [11.93, 79.83], [11.75, 79.77]],
  },
];

export type City = {
  slug: string;
  name: string;
  state: string;
  center: LatLng;
  nearby: string;
  // Public projects announced for the city (from press coverage), shown as their own section.
  projects?: { title: string; text: string; sites: string[] };
};

export const CITIES: City[] = [
  {
    slug: "chennai",
    name: "Chennai",
    state: "Tamil Nadu",
    center: [13.0827, 80.2707],
    nearby: "Guindy, Ambattur, Padi, Maduravoyal, OMR and Sriperumbudur",
    projects: {
      title: "Public charging with Greater Chennai Corporation",
      text: "In November 2025 Relux Electric and Greater Chennai Corporation announced nine public EV charging sites in city parks and beach parking, each able to charge two cars and three two-wheelers at a time.",
      sites: [
        "Marina Beach Parking",
        "Besant Nagar Beach Parking",
        "Nageswara Rao Park, Mylapore",
        "Bougainvillea Park, Anna Nagar",
        "Semmozhi Poonga, Teynampet",
        "Corporation Playground Parking, T. Nagar",
        "Somasundaram Park, T. Nagar",
        "Mangal Lake Park, Ambattur",
        "Ashtalakshmi Temple Parking, Besant Nagar",
      ],
    },
  },
  { slug: "coimbatore", name: "Coimbatore", state: "Tamil Nadu", center: [11.0168, 76.9558], nearby: "Coimbatore city and the surrounding district" },
  { slug: "salem", name: "Salem", state: "Tamil Nadu", center: [11.6643, 78.146], nearby: "Salem, Yercaud, Thoppur and the Salem–Ulundurpet highway" },
  { slug: "puducherry", name: "Puducherry", state: "Puducherry", center: [11.9416, 79.8083], nearby: "Puducherry, Kalapet (ECR), Cuddalore and Tindivanam" },
  { slug: "madurai", name: "Madurai", state: "Tamil Nadu", center: [9.9252, 78.1198], nearby: "Madurai and the surrounding district" },
  { slug: "trichy", name: "Trichy", state: "Tamil Nadu", center: [10.7905, 78.7047], nearby: "Tiruchirappalli and the surrounding district" },
  { slug: "hyderabad", name: "Hyderabad", state: "Telangana", center: [17.385, 78.4867], nearby: "Hyderabad, Secunderabad and HITEC City" },
  { slug: "chandigarh", name: "Chandigarh", state: "Chandigarh", center: [30.7333, 76.7794], nearby: "Chandigarh sectors 34 and 37" },
];

const CORRIDOR_BAND_KM = 5;
export const CITY_RADIUS_KM = 40;
// Below this, a city page would be thin; it isn't generated.
export const MIN_STATIONS_PER_PAGE = 2;

const toRad = (d: number) => (d * Math.PI) / 180;

export function distanceKm(a: LatLng, b: LatLng) {
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// Distance from a point to a polyline, on a local flat projection (fine at highway scale).
function distanceToPathKm(p: LatLng, path: LatLng[]) {
  const k = 111.32;
  const c = Math.cos(toRad(p[0]));
  const xy = (q: LatLng) => [q[1] * k * c, q[0] * k];
  const [px, py] = xy(p);
  let best = Infinity;
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, ay] = xy(path[i]);
    const [bx, by] = xy(path[i + 1]);
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(px - ax - t * dx, py - ay - t * dy));
  }
  return best;
}

// Rejects out-of-range values too (e.g. a latitude typed as 133.0003 instead of 13.0003).
const coords = (s: GeoStation): LatLng | null => {
  const lat = parseFloat(s.latitude);
  const lng = parseFloat(s.longitude);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : null;
};

export async function loadGeoStations() {
  const stations = await fetchApiList<GeoStation>("/api/locations/");
  return stations.filter((s) => s.name && s.city && coords(s));
}

export const stationPath = (s: GeoStation) => `/locations/${locationSlug(s.name, s.city)}`;

// Each station belongs to the corridor it is closest to (within the band), or whose highway its address names.
export function stationsOnCorridor(stations: GeoStation[], corridor: Corridor) {
  return stations
    .map((s) => {
      const p = coords(s)!;
      const dists = CORRIDORS.map((c) => distanceToPathKm(p, c.path));
      const mine = dists[CORRIDORS.indexOf(corridor)];
      const nearest = dists.indexOf(Math.min(...dists));
      const named = corridor.label.test(highwayOf(s.name, s.address) || "");
      const onIt = named || (mine <= CORRIDOR_BAND_KM && CORRIDORS[nearest] === corridor);
      return onIt ? { station: s, offsetKm: mine } : null;
    })
    .filter((x): x is { station: GeoStation; offsetKm: number } => x !== null)
    // Order along the route: by distance from the corridor's first waypoint.
    .sort((a, b) => distanceKm(corridor.path[0], coords(a.station)!) - distanceKm(corridor.path[0], coords(b.station)!));
}

export function stationsNearCity(stations: GeoStation[], city: City) {
  return stations
    .map((s) => ({ station: s, distanceKm: distanceKm(city.center, coords(s)!) }))
    .filter((x) => x.distanceKm <= CITY_RADIUS_KM)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

export const maxKw = (stations: GeoStation[]) =>
  Math.max(0, ...stations.flatMap((s) => (s.charger_power || "").match(/\d+/g)?.map(Number) ?? []));

// City-to-city trips built on the corridor station lists. Distances are approximate road distances.
export const ROUTES = [
  { slug: "chennai-to-bengaluru-ev", from: "Chennai", to: "Bengaluru", km: 350, via: "NH 48 via Sriperumbudur, Vellore and Krishnagiri", corridor: "chennai-bengaluru" },
  { slug: "chennai-to-trichy-ev", from: "Chennai", to: "Trichy", km: 330, via: "NH 32 / NH 38 via Tindivanam, Villupuram and Perambalur", corridor: "chennai-trichy" },
  { slug: "chennai-to-puducherry-ev", from: "Chennai", to: "Puducherry", km: 150, via: "the East Coast Road (ECR) via Mahabalipuram", corridor: "ecr-chennai-puducherry" },
  { slug: "bengaluru-to-salem-ev", from: "Bengaluru", to: "Salem", km: 200, via: "NH 44 via Hosur, Krishnagiri and Dharmapuri", corridor: "nh-44-krishnagiri-salem-namakkal" },
];

// Chennai localities for /ev-charging-near/{slug}. Ordered by how often people search for them, so when several
// localities share exactly the same nearby stations the first one names the page and the rest are "also covers".
export type Locality = { slug: string; name: string; center: LatLng };

export const CHENNAI_LOCALITIES: Locality[] = [
  { slug: "anna-nagar", name: "Anna Nagar", center: [13.085, 80.2101] },
  { slug: "velachery", name: "Velachery", center: [12.9815, 80.218] },
  { slug: "omr-sholinganallur", name: "OMR / Sholinganallur", center: [12.901, 80.2279] },
  { slug: "t-nagar", name: "T. Nagar", center: [13.0418, 80.2341] },
  { slug: "adyar", name: "Adyar", center: [13.0012, 80.2565] },
  { slug: "guindy", name: "Guindy", center: [13.0067, 80.2206] },
  { slug: "porur", name: "Porur", center: [13.0382, 80.1565] },
  { slug: "tambaram", name: "Tambaram", center: [12.9249, 80.1] },
  { slug: "medavakkam", name: "Medavakkam", center: [12.92, 80.192] },
  { slug: "ambattur", name: "Ambattur", center: [13.1143, 80.1548] },
  { slug: "padi", name: "Padi", center: [13.0961, 80.1867] },
  { slug: "maduravoyal", name: "Maduravoyal", center: [13.064, 80.169] },
  { slug: "koyambedu", name: "Koyambedu", center: [13.0694, 80.1948] },
  { slug: "egmore", name: "Egmore", center: [13.0732, 80.2609] },
  { slug: "mylapore", name: "Mylapore", center: [13.0339, 80.2619] },
  { slug: "besant-nagar", name: "Besant Nagar", center: [13.0002, 80.2668] },
  { slug: "pallavaram", name: "Pallavaram", center: [12.9675, 80.1491] },
];

export const LOCALITY_RADIUS_KM = 5;
// Private sites (members only) aren't useful to someone searching "EV charging near me".
const isPublic = (s: GeoStation) => !/members only/i.test(s.name);

export type LocalityPage = {
  locality: Locality;
  alsoCovers: Locality[];
  items: { station: GeoStation; distanceKm: number }[];
};

// One page per distinct set of nearby stations: localities whose station set is the same as (or inside) an earlier
// page's set are folded into that page instead of becoming near-duplicate pages.
export function localityPages(stations: GeoStation[]): LocalityPage[] {
  const pages: LocalityPage[] = [];
  const ranked = CHENNAI_LOCALITIES.map((locality, order) => ({
    locality,
    order,
    items: stations
      .filter(isPublic)
      .map((s) => ({ station: s, distanceKm: distanceKm(locality.center, coords(s)!) }))
      .filter((x) => x.distanceKm <= LOCALITY_RADIUS_KM)
      .sort((a, b) => a.distanceKm - b.distanceKm),
  }))
    .filter((x) => x.items.length >= MIN_STATIONS_PER_PAGE)
    .sort((a, b) => b.items.length - a.items.length || a.order - b.order);

  for (const r of ranked) {
    const ids = new Set(r.items.map((x) => String(x.station.id)));
    const host = pages.find((p) => [...ids].every((id) => p.items.some((x) => String(x.station.id) === id)));
    if (host) host.alsoCovers.push(r.locality);
    else pages.push({ locality: r.locality, alsoCovers: [], items: r.items });
  }
  return pages;
}
