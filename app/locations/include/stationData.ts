// Shared between the server page (JSON-LD) and the client detail view so the FAQ schema always matches what is shown.
export const faqsList = [
  {
    q: "What type of charger is available at this station?",
    a: "This station is equipped with high-speed DC Fast Chargers (CCS2 Dual Gun connectors) supporting rapid charging, compatible with all 4-wheeler EVs in India."
  },
  {
    q: "What is the charging cost at this station?",
    a: "The standard tariff is approximately ₹18 / kWh (indicative). Real-time billing and wallet debits are calculated seamlessly through the Relux Mobile App."
  },
  {
    q: "Is the charging station open 24x7?",
    a: "Yes, all Relux Electric charging stations operate 24 hours a day, 7 days a week with automated access, lighting, and security monitoring."
  },
  {
    q: "How many chargers are currently available?",
    a: "The station features high-power charging bays. You can view real-time live availability directly in the Relux App or on this page."
  },
  {
    q: "What amenities & facilities are available nearby?",
    a: "Drivers can relax at nearby restrooms, air-conditioned seating areas, coffee shops, and secure parking while their vehicle charges."
  }
];

// Relux Electric's overall Google rating (brand-level, not per station). Update when the Google rating changes.
export const RELUX_GOOGLE_RATING = 4.8;

// Relux Electric's Google reviews. Replace with the exact Business Profile reviews link
// (Google Maps → Relux Electric → Reviews → Share) or https://search.google.com/local/reviews?placeid=<PLACE_ID>.
export const RELUX_GOOGLE_REVIEWS_URL =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent("Relux Electric India Private Limited, PRV Towers, Guindy, Chennai 600032");

// Where a station's stars link to: its own Google reviews when we know the place, otherwise Relux Electric's.
export function googleReviewsUrlFor(station: { google_place_id?: string | null; google_business_url?: string | null }) {
  if (station.google_place_id) {
    return `https://search.google.com/local/reviews?placeid=${encodeURIComponent(station.google_place_id)}`;
  }
  return station.google_business_url?.trim() || RELUX_GOOGLE_REVIEWS_URL;
}
