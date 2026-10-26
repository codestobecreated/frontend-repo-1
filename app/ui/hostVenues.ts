// Venue types that can host a Relux charger (/host/{slug}). Example stations are matched from real station
// names at build time — a venue page only lists Relux sites that actually exist; none are invented.

export type HostVenue = {
  slug: string;
  name: string;
  short: string;
  match: RegExp;
  dwell: string;
  why: string;
  chargers: { title: string; text: string }[];
  models: string;
  considerations: string[];
  faqs: { q: string; a: string }[];
};

export const HOST_VENUES: HostVenue[] = [
  {
    slug: "hotels-resorts",
    name: "Hotels & resorts",
    short: "hotel or resort",
    match: /\b(hotel|resort|inn|retreat|residency|the fern|bergamont|grand resort|theme park)\b/i,
    dwell: "Overnight stays and long meals — guests are parked for hours.",
    why: "EV drivers plan trips around where they can charge. A charger puts your property on the Relux app map, brings in travellers who would otherwise drive past, and lets overnight guests leave with a full battery.",
    chargers: [
      { title: "AC 7.4–22 kW for overnight guests", text: "Slow, low-cost charging while guests sleep — the car is full by check-out." },
      { title: "DC 60 kW for highway hotels", text: "Travellers stopping for a meal can add most of their range in 30–40 minutes." },
      { title: "DC 120 kW for destination resorts", text: "Fast turnaround for weekend crowds and day visitors." },
    ],
    models: "Zero Investment suits hotels with good highway frontage or tourist footfall; CaaS or a franchise suits hotels that want to keep the charging revenue.",
    considerations: ["Two to four parking bays close to the entrance", "Three-phase power with spare sanctioned load (or a separate EV connection)", "24x7 access to the charging bays", "Visibility from the main road"],
    faqs: [
      { q: "Should a hotel install AC or DC EV chargers?", a: "City and resort hotels with overnight guests do well with AC chargers (7.4–22 kW). Highway hotels and restaurants where travellers stop for an hour benefit from DC fast chargers (60 kW or more)." },
      { q: "Can my hotel get an EV charger with zero investment?", a: "Yes. Under Relux's Zero Investment model you provide the parking space; Relux funds, installs, owns and maintains the charger and shares the charging revenue with you." },
      { q: "Will an EV charger bring more guests?", a: "Your hotel appears as a charging location in the Relux app and on the station map, so EV drivers planning trips can find you; many plan meal and overnight stops around chargers." },
    ],
  },
  {
    slug: "highway-restaurants",
    name: "Highway restaurants & cafés",
    short: "restaurant or café",
    match: /\b(cafe|café|restaurant|restaurent|pakoda|food|dhaba|mess|bakery|sweets)\b/i,
    dwell: "30–60 minute meal stops — exactly the length of a DC fast charge.",
    why: "A fast charger turns a meal stop into a charging stop. Drivers choose restaurants where they can charge, and spend the waiting time — and money — at your tables.",
    chargers: [
      { title: "DC 60 kW", text: "Adds most of a car's range during a 30–40 minute meal." },
      { title: "DC 120 kW", text: "For busy highway stretches where several cars arrive together." },
      { title: "Canopy & signage", text: "Visible branding that tells drivers on the highway they can charge here." },
    ],
    models: "Zero Investment works well for restaurants on national highways; a franchise lets owners keep all the charging revenue.",
    considerations: ["Highway frontage with easy entry and exit", "Two or more parking bays near seating", "Three-phase power and space for the charger cabinet", "Washrooms and seating for drivers"],
    faqs: [
      { q: "Is an EV charger profitable for a highway restaurant?", a: "Charging revenue plus extra food sales from drivers who stop to charge. Relux's expected ROI for franchise stations is 3–5 years, depending on traffic, tariff and utilisation; with Zero Investment there is no capital outlay." },
      { q: "Which charger suits a dhaba or highway restaurant?", a: "A 60 kW DC charger matches a typical meal stop; 120 kW suits busy corridors." },
    ],
  },
  {
    slug: "malls-retail",
    name: "Malls & retail stores",
    short: "mall or store",
    match: /\b(store|stores|mall|mart|market|ak plaza)\b/i, // not plain "plaza": toll plazas are highway sites
    dwell: "One to three hours of shopping — enough for a solid AC or DC top-up.",
    why: "Shoppers with EVs pick stores where they can charge while they shop, and stay longer. Chargers also signal a modern, green brand.",
    chargers: [
      { title: "AC 22 kW", text: "Charges while customers shop for an hour or two." },
      { title: "DC 60 kW", text: "Quick top-ups for shorter visits and taxi drivers." },
      { title: "Multiple bays", text: "Several connectors so weekend crowds don't queue." },
    ],
    models: "Zero Investment for high-footfall malls; CaaS for retailers who want to own chargers over time.",
    considerations: ["Dedicated, marked EV bays in the parking area", "Three-phase power near the parking", "Charger access during store hours (or 24x7 if parking is open)", "Clear signage from the entrance"],
    faqs: [
      { q: "Do EV chargers increase footfall at malls?", a: "EV drivers actively look for places to charge, and a charger lists your store on the Relux app map; shoppers tend to stay for the length of a charging session." },
      { q: "Can chargers run only during store hours?", a: "Yes — operating hours are set per station and shown in the app, though 24x7 access attracts more drivers." },
    ],
  },
  {
    slug: "car-dealerships",
    name: "Car dealerships & service centres",
    short: "car dealership",
    match: /\b(mahindra|tata motors|hyundai|kia|mg motor|byd|toyota|showroom|motors)\b/i,
    dwell: "Test drives, deliveries and service visits.",
    why: "EV buyers ask where they will charge. A public charger at the showroom answers that question, charges demo and delivery cars, and brings EV owners back between services.",
    chargers: [
      { title: "DC 30–60 kW", text: "Charges demo and delivery vehicles between customers." },
      { title: "AC 7.4–22 kW in the service bay", text: "Top-ups while cars are being serviced." },
      { title: "Public access", text: "Opening the charger to the public turns it into a revenue source and a footfall driver." },
    ],
    models: "CaaS or a franchise suits dealers who want to own the chargers; Zero Investment suits dealers with road-facing parking.",
    considerations: ["Road-facing parking for public access", "Power capacity alongside workshop loads", "Separate bays for demo cars and public charging"],
    faqs: [
      { q: "Why should a car dealer install a public EV charger?", a: "It reassures EV buyers, keeps demo and delivery cars charged, and earns charging revenue from the public." },
    ],
  },
  {
    slug: "hospitals",
    name: "Hospitals & clinics",
    short: "hospital",
    match: /\b(hospital|clinic|medical|health)\b/i,
    dwell: "Visitors and staff park for hours.",
    why: "Patients' families, visitors and staff spend long hours on site. A charger is a practical amenity — and hospitals with free public access can qualify for PM E-DRIVE support for public chargers at government institutions.",
    chargers: [
      { title: "AC 22 kW", text: "For staff and long-stay visitors." },
      { title: "DC 30–60 kW", text: "For doctors on call and short visits." },
      { title: "24x7 access", text: "Hospitals run round the clock; so can the chargers." },
    ],
    models: "Zero Investment or CaaS; government hospitals should check PM E-DRIVE eligibility.",
    considerations: ["Bays away from emergency access routes", "Reliable power with backup", "24x7 security and lighting"],
    faqs: [
      { q: "Do hospitals get a subsidy for EV chargers?", a: "Under PM E-DRIVE (2025 guidelines), public chargers at government offices, hospitals and educational institutions can get up to 100% support for upstream infrastructure and equipment if public access is free. Private hospitals can use Relux's Zero Investment model." },
    ],
  },
  {
    slug: "offices-it-parks",
    name: "Offices & IT parks",
    short: "office or IT park",
    match: /\b(knowledge city|tech park|it park|office|business park|sez|amtz|cobalta)\b/i,
    dwell: "A full working day — six to nine hours.",
    why: "Employees increasingly drive EVs and need daytime charging. Workplace charging supports ESG goals, and in Tamil Nadu daytime (solar-hour) EV tariffs are the cheapest of the day.",
    chargers: [
      { title: "AC 7.4–22 kW, many points", text: "Each car only needs a slow charge over a workday — more connectors matter more than speed." },
      { title: "One DC 60 kW", text: "For visitors, pool cars and staff who forgot to charge." },
      { title: "Solar + charging", text: "Pair rooftop or carport solar with daytime charging." },
    ],
    models: "CaaS for campuses that want to own the chargers; Zero Investment for public-facing parking.",
    considerations: ["Load management across many chargers", "Access control for staff vs public bays", "Usage reports per department or tenant"],
    faqs: [
      { q: "What chargers are best for an office car park?", a: "Mostly AC chargers (7.4–22 kW) because cars are parked all day, plus one DC fast charger for quick top-ups." },
    ],
  },
  {
    slug: "colleges-universities",
    name: "Colleges & universities",
    short: "college",
    match: /\b(univ|university|college|institute|school|academy)\b/i,
    dwell: "Staff and students park for the whole day.",
    why: "Campuses have large car parks, long dwell times and a visible commitment to sustainability. Public chargers at educational institutions can qualify for PM E-DRIVE support if public access is free.",
    chargers: [
      { title: "AC 22 kW", text: "Day-long charging for staff and students." },
      { title: "DC 30–60 kW", text: "For visitors and campus fleet vehicles." },
      { title: "Learning lab", text: "Chargers double as a live demonstration for engineering students." },
    ],
    models: "Zero Investment for public-facing parking; CaaS for campus fleets.",
    considerations: ["Parking near the main gate for public access", "Power capacity and solar potential on campus buildings", "Security and lighting"],
    faqs: [
      { q: "Can a college get an EV charger at no cost?", a: "With Relux's Zero Investment model Relux funds and maintains the charger. Government-funded institutions offering free public access should also check PM E-DRIVE support." },
    ],
  },
  {
    slug: "petrol-pumps",
    name: "Petrol pumps & fuel stations",
    short: "fuel station",
    match: /\b(petrol|fuel|bunk|filling station|iocl|bpcl|hpcl)\b/i,
    dwell: "Short stops of 15–40 minutes.",
    why: "Fuel stations already sit on the right roads, have power and are built for vehicles to stop. Adding a DC fast charger future-proofs the site as more drivers switch to EVs.",
    chargers: [
      { title: "DC 60–120 kW", text: "Short stops need fast chargers." },
      { title: "Canopy-integrated", text: "Chargers under or beside the forecourt canopy." },
      { title: "Convenience store tie-in", text: "Drivers spend the charging time in your store." },
    ],
    models: "A franchise for owners who want the charging revenue; Zero Investment where space is limited.",
    considerations: ["Safe separation from fuel dispensers as per norms", "Three-phase power capacity", "Space for vehicles to wait without blocking fuel lanes"],
    faqs: [
      { q: "Can a petrol pump add an EV charging station?", a: "Yes — many fuel stations add DC fast chargers in a separate bay. Relux assesses power availability and layout before installation." },
    ],
  },
];
