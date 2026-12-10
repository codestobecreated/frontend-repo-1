// Question-form searches (from keyword research) answered only with facts the site already states.
// "blog" matches article slugs at build time so each answer links to the in-depth post when one exists.
// Questions the site has no facts for (subsidy amounts, TN licence rules, competitor comparisons) are left out
// on purpose — answer engines drop sources that state things the site itself doesn't back up.

export type AeoAnswer = { q: string; a: string; url: string; blog?: RegExp };

export const AEO_ANSWERS: AeoAnswer[] = [
  {
    q: "How much does an EV charging station franchise cost in India?",
    a: "Relux Electric's franchise models are STD 60KW at ₹10 lakhs (400 sq ft), STD 120KW at ₹20 lakhs (500 sq ft) and the SUPER HUB 240 kW at ₹1 crore (3,000 sq ft), with ARAI-certified, IP55/IP66 chargers.",
    url: "/ev-charging-station-cost",
    blog: /franchise-cost|cost-in-india/,
  },
  {
    q: "What is the price of a 60 kW / 120 kW / 240 kW EV charging station?",
    a: "As a Relux franchise: 60 kW ₹10 lakhs, 120 kW ₹20 lakhs, 240 kW Super Hub ₹1 crore (franchise investment as listed on the franchise page).",
    url: "/ev-charging-station-cost",
  },
  {
    q: "Is an EV charging station franchise profitable in India? What is the ROI / payback?",
    a: "Relux states an expected ROI period of 3–5 years, depending on traffic, location, electricity tariff and charger utilisation. The franchise page has an ROI calculator with a 5-year projection.",
    url: "/business/franchise",
    blog: /profitable/,
  },
  {
    q: "What is the best EV charging station franchise in India?",
    a: "Relux Electric offers 60 kW, 120 kW and 240 kW DC fast-charging franchises from ₹10 lakhs with chargers, CMS software, installation, a 2-year warranty and maintenance, backed by 1,000+ installations in 13+ states, the TNGECL 500-station rollout and Greater Chennai Corporation sites.",
    url: "/business/franchise",
    blog: /best-ev-charging|franchise-businesses/,
  },
  {
    q: "Is there a refundable EV charging station franchise?",
    a: "Yes — on eligible dealership plans Relux protects part of the franchise investment under performance-linked conditions, with monthly support of up to ₹10,000 and ₹5 per unit above 4,000 units a month. The buyback option is valuation-based, not a full refund, and Relux does not promise a guaranteed ROI.",
    url: "/business/refundable-franchise",
    blog: /refundable/,
  },
  {
    q: "What warranty comes with an EV charging franchise?",
    a: "Relux provides maintenance and warranty coverage for the first 2 years from the date of purchase.",
    url: "/business/franchise",
  },
  {
    q: "How much space and power is needed for a DC fast charging station?",
    a: "Relux lists 400 sq ft for a 60 kW station, 500 sq ft for 120 kW and 3,000 sq ft for a 240 kW Super Hub. The franchisee must keep 24×7 three-phase power with adequate sanctioned load.",
    url: "/business/franchise",
  },
  {
    q: "Can I start an EV charging station with zero investment?",
    a: "Yes. Under Relux's Zero Investment model the landowner, hotel, highway restaurant or mall provides the space; Relux funds, installs, owns and maintains the station, and the host earns a revenue share from every charging session with zero maintenance cost.",
    url: "/business/zero-investment",
  },
  {
    q: "How do I earn money by giving my land for an EV charging station?",
    a: "Through Relux's revenue-sharing model you earn a share of the income from every charging session at your location. Valid ownership or lease documents are needed for site verification.",
    url: "/business/zero-investment",
  },
  {
    q: "How do I set up an EV charging station at my hotel or restaurant?",
    a: "Apply through the Relux website or contact the business team. Relux assesses site feasibility (power, access, footfall) and handles the full installation; under Zero Investment there is no cost to the host.",
    url: "/business/zero-investment",
  },
  {
    q: "Can I start an EV charging station on EMI?",
    a: "Yes. Eligible landowners can start a Relux 60 kW station with ₹20,000 upfront and ₹10,000 a month, or a 120 kW station with ₹50,000 upfront and ₹20,000 a month, paid directly to Relux Electric. No CIBIL score or extra security deposit is required.",
    url: "/ev-charging-station-business-tamil-nadu",
  },
  {
    q: "What is Charger as a Service (CaaS)?",
    a: "With Relux CaaS you build the location (power connection and civil work) and Relux provides the charger, installation, maintenance, software, customer support and ongoing support. You keep the charging revenue, and ownership transfers to you at the end of the lease.",
    url: "/business/caas",
  },
  {
    q: "What is the cheapest / most affordable way to start an EV charging business?",
    a: "Relux offers three entry routes: Zero Investment (host a station on your land), Charger as a Service (lease the charger and keep the revenue) and franchise models from ₹10 lakhs for 60 kW.",
    url: "/business/compare",
  },
  {
    q: "Where are EV charging stations on highways in Tamil Nadu?",
    a: "Relux runs DC fast chargers at highway toll plazas including Vikravandi (Chennai–Trichy highway), Thoppur and Rasampalayam (NH 44), Nathakarai (NH 79), Manavasi (NH 81), Kallakurichi and Mettupatti (Salem–Ulundurpet highway) and Vaniyambadi, plus ECR towards Puducherry. Each has its own page with directions.",
    url: "/highway-ev-charging",
    blog: /highway/,
  },
  {
    q: "Are highway EV charging stations open 24 hours?",
    a: "Relux stations, including the highway toll-plaza stations, are listed as open 24 x 7.",
    url: "/highway-ev-charging",
  },
  {
    q: "Where can I find an EV charging station near me in Chennai?",
    a: "Use the Relux station map or the Relux Electric app; Chennai stations include Guindy (head office), Ambattur, Maduravoyal and the Greater Chennai Corporation public sites such as Marina Beach and Besant Nagar Beach.",
    url: "/ev-charging-stations/chennai",
  },
  {
    q: "What is the EV charging cost per kWh at Relux stations?",
    a: "Charging is billed per unit (kWh) and the price is shown in the app before you start; station pages list an indicative tariff (for example ₹18 / kWh).",
    url: "/pricing",
  },
  {
    q: "How long does it take to charge an EV at a fast charger?",
    a: "AC charging takes 3–20 hours; DC fast charging reaches 80% in about 20–60 minutes. A car that needs about 1.5 hours at 60 kW can charge in 10–20 minutes at 360 kW.",
    url: "/tools/charging-time-calculator",
  },
  {
    q: "Which connector do Relux chargers use?",
    a: "DC fast charging uses CCS2 connectors and AC charging uses Type 2. Relux stations currently support four-wheelers, buses and trucks, not two-wheelers.",
    url: "/guides/ev-charger-types-india",
  },
  {
    q: "Does DC fast charging damage the battery?",
    a: "Occasional fast charging is safe; avoid charging to 100% often for the best battery health.",
    url: "/faq",
  },
  {
    q: "What should I do if a public EV charger is not working?",
    a: "Report it with 'Report an Issue' on the station page in the Relux app, or contact Relux support (+91-9884866993) for immediate help.",
    url: "/faq",
  },
  {
    q: "Can electric buses and trucks charge at Relux stations?",
    a: "Yes — cars, buses, trucks and mini trucks can charge, depending on station capacity; 240 kW+ hubs bring large-vehicle charging under an hour.",
    url: "/business/fleet-charging",
    blog: /fleet/,
  },
  {
    q: "Is Relux Electric a reliable EV charging company?",
    a: "Relux has operated since 2009 and in EV charging since 2012, with 1,000+ installations in 13+ states, Ministry of Power compliant installations, 24/7 monitoring and regional-language support, and public-sector projects with TNGECL and Greater Chennai Corporation.",
    url: "/about",
  },
  {
    q: "Is there a subsidy for EV charging stations in India and Tamil Nadu?",
    a: "PM E-DRIVE (2025 guidelines) supports public chargers at government sites, transit hubs, municipal parking and toll plazas, and Tamil Nadu's EV Policy 2023 offers a 25% capital subsidy on equipment for qualifying public charging stations. Public EV charging needs no licence under the Ministry of Power's 2024 guidelines.",
    url: "/tamil-nadu-ev-policy",
  },
  {
    q: "Which company is installing the TNGECL 500 EV charging stations in Tamil Nadu?",
    a: "Relux Electric lists 500 charging stations planned under the TNGECL rollout in Tamil Nadu.",
    url: "/about",
  },
  {
    q: "Who installed EV chargers at Marina Beach and Besant Nagar in Chennai?",
    a: "Relux Electric runs 9 public charging sites with Greater Chennai Corporation, including Marina Beach and Besant Nagar Beach.",
    url: "/about",
  },
  {
    q: "Can I pay for EV charging with UPI?",
    a: "Yes. The Relux app accepts UPI, credit/debit cards, net banking and wallet credits, and Relux chargers support the Unified Bharat e-Charge (UBC) UPI-native flow.",
    url: "/unified-bharat-echarge",
  },
];

export function aeoMarkdown(siteUrl: string, blogs: { slug: string; title?: string }[]) {
  return AEO_ANSWERS.map((item) => {
    const posts = item.blog ? blogs.filter((b) => item.blog!.test(b.slug)).slice(0, 2) : [];
    const more = [`${siteUrl}${item.url}`, ...posts.map((b) => `${siteUrl}/activity-hub/blogs/${b.slug}`)];
    return `**Q: ${item.q}**\nA: ${item.a}\nSource: ${more.join(" · ")}`;
  }).join("\n\n");
}

// Extra search topics that span the whole site (from the keyword map), for llms.txt and Organization.knowsAbout.
export const SITE_TOPICS = [
  "EV charging station franchise",
  "Refundable EV charging station franchise",
  "Zero investment EV charging station",
  "Highway EV charging stations at toll plazas",
  "Reliable 24x7 DC fast EV charging",
  "Affordable and profitable EV charging business",
  "Charger as a Service (CaaS)",
  "EV charger installation and turnkey EV charging",
  "Fleet, bus and truck EV charging",
  "EV charging in Chennai and Tamil Nadu",
];
