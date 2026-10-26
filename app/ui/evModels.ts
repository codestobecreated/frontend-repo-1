// EV models sold in India, for the per-car charging pages and the calculators. Values are the manufacturer's
// published figures (checked 23 Oct 2026); `conf` says how they were verified:
//   "official" = OEM India page/brochure, "secondary" = one reputable spec site (Autocar India etc.).
// Variants with conflicting official figures (e.g. Nexon EV 30, Harrier EV 65, MG Comet DC) are left out
// until the OEM settles them. Range cycles differ (MIDC, ARAI, NEDC, WLTP) — always show the cycle.

export type EvVariant = {
  name: string;
  batteryKwh: number;
  maxDcKw: number | null; // car's peak DC acceptance; null when the OEM only states the charger needed
  dcClaim: string; // OEM claim, verbatim in substance
  acKw: number | null;
  acClaim?: string;
  rangeKm: number;
  rangeCycle: string;
  kmPerKwh?: number; // Autocar India real-world test, where available
  conf: "official" | "secondary";
};

export type EvModel = {
  slug: string;
  brand: string;
  model: string;
  connector: string;
  variants: EvVariant[];
  sources: string[];
  note?: string;
};

export const EV_MODELS: EvModel[] = [
  {
    slug: "tata-nexon-ev",
    brand: "Tata",
    model: "Nexon EV",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "45 kWh", batteryKwh: 45, maxDcKw: 60, dcClaim: "10–80% in about 40 minutes on a 60 kW DC fast charger", acKw: 7.2, acClaim: "about 6 h 36 min (10–100%)", rangeKm: 489, rangeCycle: "MIDC P1+P2", kmPerKwh: 7.79, conf: "official" },
    ],
    sources: ["https://ev.tatamotors.com/nexon/ev.html", "https://www.autocarindia.com/auto-features/real-world-ev-range-tested-of-top-ev-cars-in-india-434105"],
  },
  {
    slug: "tata-punch-ev",
    brand: "Tata",
    model: "Punch EV",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "30 kWh", batteryKwh: 30, maxDcKw: 65, dcClaim: "20–80% in about 26 minutes", acKw: 7.2, rangeKm: 365, rangeCycle: "ARAI", conf: "secondary" },
      { name: "40 kWh", batteryKwh: 40, maxDcKw: 65, dcClaim: "20–80% in 26 minutes", acKw: 7.2, acClaim: "about 5.3 h", rangeKm: 468, rangeCycle: "MIDC P1+P2", conf: "official" },
    ],
    sources: ["https://ev.tatamotors.com/punch/ev/specifications.html", "https://www.autocarindia.com/cars/tata/punch-ev/specification"],
    note: "Peak DC power (65 kW) is from Autocar India; Tata states the time but not the kW.",
  },
  {
    slug: "tata-tiago-ev",
    brand: "Tata",
    model: "Tiago EV",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "24 kWh", batteryKwh: 24, maxDcKw: 30, dcClaim: "10–80% in about 35 minutes on a 30 kW DC charger", acKw: 7.2, acClaim: "about 3.6 h with 7.2 kW", rangeKm: 285, rangeCycle: "MIDC (2026 facelift)", kmPerKwh: 7.77, conf: "official" },
    ],
    sources: ["https://ev.tatamotors.com/blogs/tata-tiago-ev-next-gen-faqs.html", "https://www.autocarindia.com/cars/tata/tiago-EV"],
  },
  {
    slug: "tata-curvv-ev",
    brand: "Tata",
    model: "Curvv EV",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "55 kWh", batteryKwh: 55, maxDcKw: 70, dcClaim: "10–80% in 40 minutes on a 70 kW DC charger", acKw: 7.2, acClaim: "about 7.6 h (10–100%)", rangeKm: 502, rangeCycle: "MIDC P1+P2", kmPerKwh: 6.64, conf: "official" },
    ],
    sources: ["https://ev.tatamotors.com/curvv/ev.html"],
  },
  {
    slug: "tata-harrier-ev",
    brand: "Tata",
    model: "Harrier EV",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "75 kWh", batteryKwh: 75, maxDcKw: 120, dcClaim: "20–80% in about 25 minutes on a 120 kW charger", acKw: 7.2, acClaim: "10.7 h (10–100%)", rangeKm: 627, rangeCycle: "MIDC P1+P2 (RWD)", kmPerKwh: 5.35, conf: "official" },
    ],
    sources: ["https://static-assets.tatamotors.com/Production/www-tatamotors-com-NEW/wp-content/uploads/2025/06/Specification-Sheet-Harrier.ev-QWD.pdf"],
  },
  {
    slug: "tata-sierra-ev",
    brand: "Tata",
    model: "Sierra EV",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "63 kWh", batteryKwh: 63, maxDcKw: 120, dcClaim: "20–80% in about 26 minutes", acKw: 7.2, acClaim: "about 8.9 h (10–100%)", rangeKm: 535, rangeCycle: "MIDC P1+P2", conf: "official" },
      { name: "75 kWh", batteryKwh: 75, maxDcKw: 120, dcClaim: "20–80% in about 26 minutes", acKw: 7.2, acClaim: "about 10.5 h (10–100%)", rangeKm: 665, rangeCycle: "MIDC P1+P2 (RWD)", conf: "official" },
    ],
    sources: ["https://www.autocarpro.in/news/tata-motors-launches-sierraev-at-rs-1879-lakh-offers-over-500-km-real-world-range-qwd-133300"],
    note: "Peak DC power (120 kW) is from Autocar India; Tata states the time but not the kW.",
  },
  {
    slug: "mg-windsor-ev",
    brand: "MG",
    model: "Windsor EV",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "38 kWh", batteryKwh: 38, maxDcKw: 45, dcClaim: "0–80% in about 55 minutes on a 45 kW charger", acKw: 7.4, rangeKm: 332, rangeCycle: "ARAI", kmPerKwh: 8.1, conf: "secondary" },
      { name: "Pro 52.9 kWh", batteryKwh: 52.9, maxDcKw: 60, dcClaim: "20–80% in about 50 minutes on a 60 kW DC charger", acKw: 7.4, acClaim: "about 9.5 h (10–100%)", rangeKm: 449, rangeCycle: "MIDC P1+P2", conf: "official" },
    ],
    sources: ["https://www.mgmotor.co.in/vehicles/windsor-ev-electric-car-in-india", "https://www.autocarindia.com/cars/mg/windsor/range"],
  },
  {
    slug: "mg-zs-ev",
    brand: "MG",
    model: "ZS EV",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "50.3 kWh", batteryKwh: 50.3, maxDcKw: 50, dcClaim: "to 80% in about 60 minutes on a 50 kW CCS charger", acKw: 7.4, acClaim: "8.5–9 h (0–100%)", rangeKm: 461, rangeCycle: "certified", kmPerKwh: 6.7, conf: "official" },
    ],
    sources: ["https://www.mgmotor.co.in/vehicles/mgzsev-electric-car-in-india"],
  },
  {
    slug: "mahindra-xuv-3xo-ev",
    brand: "Mahindra",
    model: "XUV 3XO EV",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "39.4 kWh", batteryKwh: 39.4, maxDcKw: 50, dcClaim: "0–80% in 50 minutes on a 50 kW DC charger", acKw: 7.2, rangeKm: 351, rangeCycle: "MIDC", conf: "official" },
    ],
    sources: ["https://auto.mahindra.com/press-release/mahindra-introduces-xuv-3xo-ev-range.html"],
    note: "Replaces the XUV400, which used the same 39.4 kWh battery.",
  },
  {
    slug: "mahindra-be-6",
    brand: "Mahindra",
    model: "BE 6",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "59 kWh", batteryKwh: 59, maxDcKw: 140, dcClaim: "20–80% in about 20 minutes on a 140 kW DC charger", acKw: 11.2, rangeKm: 556, rangeCycle: "MIDC P1+P2 (launch)", conf: "official" },
      { name: "79 kWh", batteryKwh: 79, maxDcKw: 175, dcClaim: "20–80% in about 20 minutes on a 175 kW DC charger", acKw: 11.2, rangeKm: 682, rangeCycle: "MIDC P1+P2 (launch)", kmPerKwh: 5.68, conf: "official" },
    ],
    sources: ["https://www.mahindraelectricsuv.com/faq.html"],
    note: "Mahindra's current FAQ lists revised ranges (573 km and 708 km); launch figures are shown here.",
  },
  {
    slug: "mahindra-xev-9e",
    brand: "Mahindra",
    model: "XEV 9e",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "79 kWh", batteryKwh: 79, maxDcKw: 175, dcClaim: "20–80% in 20 minutes", acKw: 11.2, rangeKm: 656, rangeCycle: "MIDC P1+P2", kmPerKwh: 5.78, conf: "official" },
    ],
    sources: ["https://www.mahindraelectricsuv.com/esuv/xev-9e/MXV9.html"],
  },
  {
    slug: "mahindra-xev-9s",
    brand: "Mahindra",
    model: "XEV 9S",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "59 kWh", batteryKwh: 59, maxDcKw: 140, dcClaim: "20–80% in 20 minutes", acKw: 11.2, acClaim: "about 6 h with 11.2 kW", rangeKm: 521, rangeCycle: "MIDC P1+P2", conf: "official" },
      { name: "70 kWh", batteryKwh: 70, maxDcKw: 160, dcClaim: "20–80% in 20 minutes", acKw: 11.2, acClaim: "about 7 h with 11.2 kW", rangeKm: 600, rangeCycle: "MIDC P1+P2", conf: "official" },
      { name: "79 kWh", batteryKwh: 79, maxDcKw: 180, dcClaim: "20–80% in 20 minutes", acKw: 11.2, acClaim: "about 8 h with 11.2 kW", rangeKm: 679, rangeCycle: "MIDC P1+P2", kmPerKwh: 6.05, conf: "official" },
    ],
    sources: ["https://www.mahindraelectricsuv.com/faq.html"],
  },
  {
    slug: "hyundai-creta-electric",
    brand: "Hyundai",
    model: "Creta Electric",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "42 kWh", batteryKwh: 42, maxDcKw: null, dcClaim: "10–80% in 39 minutes (needs a charger above 100 kW)", acKw: 11, rangeKm: 420, rangeCycle: "ARAI (2026)", conf: "official" },
      { name: "51.4 kWh", batteryKwh: 51.4, maxDcKw: null, dcClaim: "10–80% in 39 minutes (needs a charger above 100 kW)", acKw: 11, rangeKm: 510, rangeCycle: "ARAI (2026)", kmPerKwh: 8.4, conf: "official" },
    ],
    sources: ["https://www.hyundai.com/in/en/find-a-car/creta-electric/highlights"],
    note: "Earlier brochures quoted 58 minutes on a 50 kW charger and lower ranges; the 2026 figures are shown.",
  },
  {
    slug: "hyundai-ioniq-5",
    brand: "Hyundai",
    model: "Ioniq 5",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "84 kWh", batteryKwh: 84, maxDcKw: null, dcClaim: "10–80% in about 18 minutes on a 350 kW charger", acKw: 11, acClaim: "about 7 h 35 min (10–100%)", rangeKm: 690, rangeCycle: "ARAI", conf: "official" },
    ],
    sources: ["https://www.hyundai.com/in/en/find-a-car/ioniq-5/specification"],
  },
  {
    slug: "kia-ev6",
    brand: "Kia",
    model: "EV6",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "84 kWh", batteryKwh: 84, maxDcKw: null, dcClaim: "10–80% in 18 minutes on a 350 kW charger; 73 minutes on a 50 kW charger", acKw: null, rangeKm: 663, rangeCycle: "ARAI (MIDC)", conf: "official" },
    ],
    sources: ["https://www.kia.com/in/our-vehicles/ev6/specs.html"],
  },
  {
    slug: "kia-carens-clavis-ev",
    brand: "Kia",
    model: "Carens Clavis EV",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "42 kWh", batteryKwh: 42, maxDcKw: null, dcClaim: "10–80% in 39 minutes on a 100 kW DC charger", acKw: 11, acClaim: "about 4 h", rangeKm: 404, rangeCycle: "ARAI (MIDC)", conf: "official" },
      { name: "51.4 kWh", batteryKwh: 51.4, maxDcKw: null, dcClaim: "10–80% in 39 minutes on a 100 kW DC charger", acKw: 11, acClaim: "about 4 h 45 min", rangeKm: 490, rangeCycle: "ARAI (MIDC)", kmPerKwh: 7.08, conf: "official" },
    ],
    sources: ["https://www.kia.com/in/our-vehicles/carens-clavis-ev/specs.html"],
  },
  {
    slug: "byd-atto-3",
    brand: "BYD",
    model: "Atto 3",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "49.92 kWh (Dynamic)", batteryKwh: 49.92, maxDcKw: 70, dcClaim: "0–80% in 50 minutes", acKw: null, rangeKm: 468, rangeCycle: "ARAI", conf: "official" },
      { name: "60.48 kWh", batteryKwh: 60.48, maxDcKw: 80, dcClaim: "0–80% in 50 minutes", acKw: null, rangeKm: 521, rangeCycle: "ARAI (MIDC)", conf: "official" },
    ],
    sources: ["https://www.bydautoindia.com/bydatto3"],
  },
  {
    slug: "byd-seal",
    brand: "BYD",
    model: "Seal",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "61.44 kWh (Dynamic)", batteryKwh: 61.44, maxDcKw: 110, dcClaim: "0–80% in 45 minutes", acKw: null, rangeKm: 510, rangeCycle: "NEDC", conf: "official" },
      { name: "82.56 kWh", batteryKwh: 82.56, maxDcKw: 150, dcClaim: "0–80% in 45 minutes", acKw: null, rangeKm: 650, rangeCycle: "NEDC (Premium)", conf: "official" },
    ],
    sources: ["https://www.bydautoindia.com/bydseal"],
  },
  {
    slug: "maruti-e-vitara",
    brand: "Maruti Suzuki",
    model: "e Vitara",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "61 kWh", batteryKwh: 61, maxDcKw: null, dcClaim: "10–80% in 45 minutes (needs a DC charger of at least 70 kW)", acKw: 7.4, acClaim: "about 9 h (10–100%)", rangeKm: 543, rangeCycle: "MIDC (CMVR Rule 124)", conf: "official" },
    ],
    sources: ["https://www.electrive.com/2026/02/19/india-maruti-suzuki-launches-the-e-vitara-as-its-first-ev/"],
  },
  {
    slug: "vinfast-vf6",
    brand: "VinFast",
    model: "VF 6",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "59.6 kWh", batteryKwh: 59.6, maxDcKw: 100, dcClaim: "10–70% in about 25 minutes", acKw: null, rangeKm: 468, rangeCycle: "ARAI (Earth)", conf: "official" },
    ],
    sources: ["https://vinfastauto.in/en/vf6"],
  },
  {
    slug: "vinfast-vf7",
    brand: "VinFast",
    model: "VF 7",
    connector: "CCS2 (DC), Type 2 (AC)",
    variants: [
      { name: "59.6 kWh (Earth)", batteryKwh: 59.6, maxDcKw: null, dcClaim: "10–70% in 24 minutes", acKw: null, rangeKm: 438, rangeCycle: "ARAI", conf: "official" },
      { name: "70.8 kWh (Wind/Sky)", batteryKwh: 70.8, maxDcKw: 110, dcClaim: "10–70% in 28 minutes", acKw: null, rangeKm: 532, rangeCycle: "ARAI (FWD)", kmPerKwh: 5.51, conf: "official" },
    ],
    sources: ["https://vinfastauto.in/en/vf7"],
  },
  {
    slug: "tesla-model-y",
    brand: "Tesla",
    model: "Model Y",
    connector: "CCS2",
    variants: [
      { name: "Standard RWD", batteryKwh: 64, maxDcKw: 175, dcClaim: "adds about 238 km in 15 minutes on a Tesla Supercharger", acKw: null, rangeKm: 500, rangeCycle: "WLTP", conf: "secondary" },
    ],
    sources: ["https://www.autocarindia.com/car-news/tesla-model-y-india-price-starts-at-rs-5989-lakh-436166"],
  },
];

export const RELUX_DC_KW = [30, 60, 120, 240];
export const RELUX_TARIFF_PER_KWH = 18; // indicative tariff shown on Relux station pages

// Simple, conservative estimate for a 10–80% DC session: the car draws at most min(charger, car peak),
// averaging ~80% of that peak over the session. Used only where the car's peak DC kW is published.
export function estimateDcMinutes(v: EvVariant, chargerKw: number, from = 10, to = 80) {
  if (!v.maxDcKw) return null;
  const avgKw = Math.min(chargerKw, v.maxDcKw) * 0.8;
  const kwh = (v.batteryKwh * (to - from)) / 100;
  return Math.round((kwh / avgKw) * 60);
}

export const sessionKwh = (v: EvVariant, from = 10, to = 80) => (v.batteryKwh * (to - from)) / 100;
