// One entry per public page, for /llms-full.txt. "summary" and "sections" describe what the page actually
// shows; "answers" are the search/AI questions that page is the right source for. Keep these in step with the
// pages — answer engines penalise sources whose fact sheets disagree with the page itself.

export type PageEntry = {
  path: string;
  name: string;
  summary: string;
  sections: string[];
  answers: string[];
  // Search topics this page is the best Relux source for (also used in its meta keywords).
  topics: string[];
};

export const PAGES: PageEntry[] = [
  {
    path: "/",
    name: "Home",
    summary:
      "Overview of the Relux Electric EV charging network: DC fast charging for every EV, the business opportunities (host a station, own a station, Charger as a Service), partners, the charging network map, the Relux Electric app and latest news.",
    sections: ["India's most trusted EV charging network", "Charger as a Service (CaaS)", "Business opportunities: host a charging station, own a charging station", "Our charging network", "Relux Electric app", "Latest updates, articles and YouTube Shorts"],
    answers: ["What is Relux Electric?", "Which company runs EV charging stations in Tamil Nadu?", "How can I start an EV charging business in India?"],
    topics: ["EV charging", "EV charging station", "EV charging network India", "DC fast charging", "EV charging company Tamil Nadu", "Relux Electric"],
  },
  {
    path: "/about",
    name: "About Relux Electric",
    summary:
      "Company background: operations since 2009 and EV charging since 2012; 1,000+ installations in 13+ states; ~₹250 crore project funding; 500 stations planned under the TNGECL rollout; 9 public sites with Greater Chennai Corporation (Marina Beach, Besant Nagar Beach); AC and DC (CCS / CHAdeMO / GB/T) charging from two-wheelers to commercial fleets, 120 kW to 1 MW hubs; Ministry of Power compliant installations; 24/7 regional-language support.",
    sections: ["We build the infrastructure that keeps EVs moving", "In EV charging before it became mainstream (2009 / 2012)", "Built for different roads, different needs", "Proof on the ground: Chennai, Tamil Nadu, across India"],
    answers: ["Is Relux Electric a reliable EV charging company?", "When was Relux Electric founded?", "Who installed EV chargers at Marina Beach Chennai?", "Which company has the TNGECL EV charging rollout?"],
    topics: ["reliable EV charging company", "EV charging company Chennai", "TNGECL EV charging stations", "GCC Chennai EV charging", "Relux Electric"],
  },
  {
    path: "/business",
    name: "EV business solutions",
    summary: "Hub for all Relux partnership models: EV charging station franchise, zero investment host partnership, Charger as a Service, and fleet & enterprise turnkey solutions.",
    sections: ["EV Charging Station Franchise", "Zero Investment Host Partnership", "Charger as a Service (CaaS)", "Fleet & Enterprise Turnkey Solutions"],
    answers: ["What EV charging business models are available in India?", "Franchise vs zero investment vs CaaS — which EV charging model is best?"],
    topics: ["EV charging business", "EV charging business models India", "EV charging franchise vs zero investment", "charger as a service"],
  },
  {
    path: "/business/franchise",
    name: "EV charging station franchise",
    summary:
      "Franchise models with prices: STD 60KW (₹10 lakhs, 400 sq ft), STD 120KW (₹20 lakhs, 500 sq ft), SUPER HUB 240 kW (₹1 crore, 3,000 sq ft); ARAI certified, IP55/IP66; ROI calculator with a 5-year projection; expected ROI 3–5 years; franchise terms (site feasibility check, chargers only via Relux, 2-year warranty & maintenance, 24×7 three-phase power, GST billing, 100% advance by RTGS).",
    sections: ["EV charging franchise models", "STD 60KW", "STD 120KW", "SUPER HUB", "Calculate your franchise returns (ROI calculator)", "Investment setup", "5-year ROI projection", "What you are investing in", "Franchise terms & guidelines"],
    answers: ["How much does an EV charging station franchise cost in India?", "Is an EV charging station franchise profitable?", "What is the ROI of an EV charging station?", "How much land is needed for an EV charging station?", "Best EV charging station franchise in India"],
    topics: ["EV charging station franchise", "EV charging franchise cost", "EV charging station franchise cost in India", "60 kW EV charging franchise 10 lakh", "120 kW EV charging franchise", "EV charging franchise ROI", "profitable EV charging business", "EV charging franchise Tamil Nadu", "EV charging franchise Chennai", "best EV charging franchise in India"],
  },
  {
    path: "/business/zero-investment",
    name: "Zero investment EV charging station",
    summary:
      "Host a Relux EV charging station on your land, hotel, highway restaurant or mall with zero investment: Relux funds, installs, owns and maintains the station; the host earns a revenue share from every charging session with zero maintenance cost, plus extra footfall and a green brand image. Enquiry form on the page.",
    sections: ["Additional income from unused space", "Seamless integration — Relux handles installation to operations", "Enhanced visibility for your business", "Zero investment enquiry form"],
    answers: ["How can I start an EV charging station with zero investment?", "Can I host an EV charger on my land for free?", "How do landowners earn from EV charging stations?"],
    topics: ["zero investment EV charging station", "EV charging station on my land", "lease land for EV charging station", "EV charging revenue sharing", "EV charger for hotels", "EV charger for highway restaurants", "free EV charger installation for business"],
  },
  {
    path: "/business/caas",
    name: "Charger as a Service (CaaS)",
    summary:
      "Lease-to-own EV chargers: the partner builds the location (power connection, civil work); Relux provides the charger, installation, maintenance, software/backend, customer support and social media optimisation; the partner keeps the charging revenue and ownership transfers at the end of the lease.",
    sections: ["How it works: lease & setup, revenue retention, transfer of ownership", "Your scope", "Relux's scope", "Is your location suitable?"],
    answers: ["What is Charger as a Service?", "Can I lease an EV charger in India?", "How to start an EV charging business with low investment?"],
    topics: ["charger as a service", "CaaS EV charging", "lease EV charger India", "low investment EV charging business", "affordable EV charging station setup"],
  },
  {
    path: "/business/service",
    name: "EV charging services & infrastructure",
    summary:
      "End-to-end EV charging infrastructure: smart home charging, DC fast charging infrastructure, commercial fleet charging, industrial solar EV charging, post-installation annual maintenance and 24/7 support.",
    sections: ["Smart home charging solutions", "DC fast charging infrastructure", "Commercial fleet charging", "Industrial solar EV charging", "Annual maintenance & 24/7 support"],
    answers: ["Who installs EV chargers for businesses and fleets in India?", "EV charger installation company in Chennai", "Solar EV charging station installation"],
    topics: ["EV charger installation", "commercial EV charger installation", "DC fast charger installation Chennai", "turnkey EV charging station", "fleet EV charging", "solar EV charging", "reliable EV charging solutions"],
  },
  {
    path: "/locations",
    name: "EV charging station map",
    summary: "Interactive map and directory of every Relux Electric charging station, with charger type, power, hours, directions and a detail page per station.",
    sections: ["Charging locations map", "Nearby stations"],
    answers: ["EV charging station near me", "Where are Relux Electric charging stations?", "EV charging stations on highways in Tamil Nadu"],
    topics: ["EV charging station near me", "highway EV charging station", "EV charging near toll plaza", "EV charging NH 44 Tamil Nadu", "Chennai Trichy highway EV charging", "EV charging station Chennai", "24 hours EV charging", "CCS2 fast charger"],
  },
  {
    path: "/faq",
    name: "FAQ",
    summary: "66 answers on finding stations, the charging process and tariff, the Relux app, RFID & AutoCharge, payments & refunds, franchise and zero investment, vehicle compatibility (cars, buses, trucks) and hosting a station.",
    sections: ["Find a charging station", "Charging process & tariff", "App & account", "RFID & AutoCharge", "Payments & refunds", "Franchise & zero investment", "Vehicle compatibility", "Host a station"],
    answers: ["How much does EV charging cost per kWh?", "How long does it take to charge an EV?", "Can buses and trucks charge at Relux stations?"],
    topics: ["EV charging cost per kWh", "how long to charge an EV", "AC vs DC charging", "EV bus and truck charging", "EV charging app"],
  },
  {
    path: "/contact",
    name: "Contact",
    summary: "Contact form, phone +91-9884866993, email enquiry@reluxelectric.com and the Chennai head-office address (PRV Towers, Guindy).",
    sections: ["Contact Relux Electric"],
    answers: ["Relux Electric contact number", "Relux Electric head office address"],
    topics: ["Relux Electric contact", "EV charging franchise enquiry"],
  },
  {
    path: "/unified-bharat-echarge",
    name: "Unified Bharat e-Charge (UBC)",
    summary: "How Relux chargers work on the Unified Bharat e-Charge open network (MHI, BHEL, NPCI): universal QR, UPI-native payments and pre-authorisation, interoperable discovery and booking.",
    sections: ["Open national network", "Universal QR standard", "UPI-native payments", "How Relux chargers work on UBC", "Why UBC readiness makes a Relux franchise future-proof"],
    answers: ["What is Unified Bharat e-Charge?", "Can I pay for EV charging with UPI?"],
    topics: ["Unified Bharat e-Charge", "UBC EV charging", "UPI EV charging", "interoperable EV charging India"],
  },
  {
    path: "/activity-hub/blogs",
    name: "Blogs",
    summary: "Articles on EV charging franchises, investment, site selection and the EV market in India.",
    sections: [],
    answers: [],
    topics: ["EV charging franchise guide", "is EV charging business profitable", "refundable EV charging station franchise"],
  },
  {
    path: "/activity-hub/videos",
    name: "Videos",
    summary: "Corporate videos, station demos, site tours and hyper-charging demonstrations.",
    sections: [],
    answers: [],
    topics: ["EV charging station video", "EV charging demo"],
  },
  {
    path: "/highway-ev-charging",
    name: "Highway EV charging",
    summary: "Every Relux station at highway toll plazas, highway hotels and bypasses, grouped into corridor pages (Chennai–Trichy, Chennai–Bengaluru NH 48, NH 44 Krishnagiri–Salem–Namakkal, Salem–Ulundurpet NH 79, ECR Chennai–Puducherry) listed in driving order.",
    sections: ["Highway network at a glance", "Choose your corridor", "All highway & toll-plaza stations", "FAQ"],
    answers: ["Where are EV charging stations on highways in Tamil Nadu?", "Are highway EV charging stations open 24 hours?", "Where can I charge on the Chennai–Trichy highway?"],
    topics: ["highway EV charging station", "EV charging near toll plaza", "EV charging on highway Tamil Nadu", "EV road trip charging", "NH 44 EV charging", "Chennai Trichy highway EV charging", "ECR EV charging"],
  },
  {
    path: "/ev-charging-stations",
    name: "EV charging stations by city",
    summary: "City pages listing Relux stations within 40 km of Chennai, Salem, Coimbatore, Puducherry, Hyderabad and Chandigarh (cities with at least two stations), plus station counts by state. The Chennai page lists the nine Greater Chennai Corporation public charging sites announced in November 2025.",
    sections: ["The Relux network at a glance", "Choose your city", "Stations by state"],
    answers: ["EV charging station near me in Chennai", "EV charging stations in Salem", "EV charging stations in Coimbatore"],
    topics: ["EV charging station near me", "EV charging station Chennai", "EV charging Salem", "EV charging Coimbatore", "EV charging Puducherry", "EV charging Hyderabad"],
  },
  {
    path: "/ev-charging-station-cost",
    name: "EV charging station cost guide",
    summary: "Cost of a DC fast-charging station in India: Relux 60 kW ₹10 lakh, 120 kW ₹20 lakh, 240 kW Super Hub ₹1 crore with space needs; what the investment covers; running costs (Tamil Nadu EV tariff, land, maintenance, no licence needed); subsidies (PM E-DRIVE, Tamil Nadu EV Policy 2023 25% capital subsidy, government land at ₹1/kWh revenue share); 3–5 year expected ROI; cited sources.",
    sections: ["What each model costs", "What the investment covers", "Running costs", "Ways to lower the upfront cost", "FAQ", "Sources"],
    answers: ["How much does an EV charging station cost in India?", "Is there a subsidy for EV charging stations?", "Do I need a licence for an EV charging station?", "What is the payback period of an EV charging station?"],
    topics: ["EV charging station cost in India", "EV charging station setup cost", "60 kW DC charger price", "120 kW EV charger price", "EV charging station subsidy", "PM E-DRIVE charging subsidy", "Tamil Nadu EV charging subsidy"],
  },
  {
    path: "/business/refundable-franchise",
    name: "Refundable EV charging franchise",
    summary: "Relux's refundable franchise terms as published by Relux: part of the investment protected under performance-linked conditions on eligible dealership plans, monthly support up to ₹10,000, ₹5 per unit above 4,000 units a month, a valuation-based buyback (not a full refund), Relux covers EB and rent on buyback/exit, no guaranteed ROI.",
    sections: ["How the refundable model works", "What it means for you", "FAQ"],
    answers: ["What is a refundable EV charging station franchise?", "Is the franchise fee fully refunded?", "Is the ROI guaranteed?"],
    topics: ["refundable EV charging station franchise", "EV charging franchise with buyback", "low risk EV charging business", "EV charging franchise minimum guarantee"],
  },
  {
    path: "/business/fleet-charging",
    name: "Fleet EV charging",
    summary: "Depot and en-route charging for cab, bus and truck fleets: 30 kW DC depot chargers, 240 kW+ heavy-duty hubs, scheduled overnight charging with fleet software, and charger sizing by vehicle type.",
    sections: ["Fleet charging solutions", "Which charger for which vehicle?", "FAQ"],
    answers: ["Can electric buses and trucks charge at Relux stations?", "Do you install charging at fleet depots?"],
    topics: ["fleet EV charging", "EV charging for cab fleets", "electric bus charging", "depot charging India", "electric truck charging Tamil Nadu"],
  },
  {
    path: "/business/compare",
    name: "Compare EV charging business models",
    summary: "Side-by-side comparison of Relux's franchise, refundable franchise, Charger as a Service and Zero Investment models: upfront investment, ownership, maintenance, income, space and who each suits.",
    sections: ["Side-by-side comparison", "FAQ"],
    answers: ["Which EV charging business model is best?", "What is the most affordable way to start an EV charging business?"],
    topics: ["EV charging franchise vs zero investment", "EV charging business models India", "charger as a service vs franchise", "affordable EV charging business"],
  },
  {
    path: "/charge",
    name: "EV charging time & cost by car",
    summary: "Official charging specs (battery kWh, max DC kW, manufacturer charging claim, AC charging, certified range) for 22 electric cars sold in India - Tata, MG, Mahindra, Hyundai, Kia, BYD, Maruti, VinFast, Tesla - with estimated 10-80% times on Relux 30/60/120/240 kW chargers and the cost at ₹18/kWh. One page per car at /charge/{model}.",
    sections: ["Cars by brand", "Per-car spec table", "Times on Relux chargers", "Cost per charge", "FAQ"],
    answers: ["How long does a Nexon EV take to charge on a fast charger?", "How much does it cost to charge a Windsor EV?", "Which EV charges fastest in India?"],
    topics: ["EV charging time by car", "Nexon EV charging time", "Windsor EV charging time", "XEV 9S charging time", "Creta Electric charging time", "EV charging cost per car"],
  },
  {
    path: "/tools/charging-time-calculator",
    name: "EV charging time calculator",
    summary: "Interactive calculator: pick a car (or enter battery size), charger (3.3-22 kW AC or 30-240 kW DC) and start/target %, get estimated time, kWh added and cost.",
    sections: ["Calculator", "How it works", "kW vs kWh"],
    answers: ["How long does it take to charge an EV?", "What is the difference between kW and kWh?"],
    topics: ["EV charging time calculator", "how long to charge EV", "kW vs kWh"],
  },
  {
    path: "/tools/ev-savings-calculator",
    name: "EV vs petrol cost calculator",
    summary: "Running-cost calculator comparing petrol and EV per km, per month and per year, with home and public fast charging; worked example ₹7.18/km petrol (₹107.76/L, 15 km/L) vs ₹2.57/km on Relux fast charging (7 km/kWh) and ₹1.14/km at home (₹8/kWh).",
    sections: ["Calculator", "Cost per km at a glance", "FAQ"],
    answers: ["What is the running cost of an EV per km in India?", "Is EV cheaper than petrol?"],
    topics: ["EV vs petrol cost per km", "electric car running cost India", "EV savings calculator"],
  },
  {
    path: "/pricing",
    name: "EV charging price & billing",
    summary: "How Relux charging is priced: per-kWh billing (indicative ₹18/kWh, exact rate in the app), what the price includes (electricity, service charge, 18% GST), wallet, refunds and invoices.",
    sections: ["What a per-kWh price includes", "How billing works", "FAQ"],
    answers: ["How much does EV charging cost per kWh?", "Is there GST on EV charging?", "Why is fast charging costlier than home charging?"],
    topics: ["EV charging price per kWh India", "EV charging cost per unit", "GST on EV charging"],
  },
  {
    path: "/how-to-charge",
    name: "How to charge at a Relux station",
    summary: "Six steps to charge at a Relux station (find, sign up, top up wallet, start by QR/RFID/AutoCharge, monitor, stop and pay), faster start options, good charging habits and troubleshooting.",
    sections: ["Step by step", "QR, RFID and AutoCharge", "Good charging habits", "FAQ"],
    answers: ["How do I use a public EV charging station?", "What is AutoCharge?", "What if a charger is not working?"],
    topics: ["how to charge EV at charging station", "RFID EV charging", "AutoCharge"],
  },
  {
    path: "/app",
    name: "Relux Electric app",
    summary: "Relux Electric app for Android and iOS: live station map with connector filters and real-time status, route search, QR/RFID/AutoCharge, wallet with UPI, live progress alerts, history and invoices.",
    sections: ["Download", "Features", "FAQ"],
    answers: ["Which app shows Relux chargers?", "How do I pay for EV charging with UPI?"],
    topics: ["Relux Electric app", "EV charging app India", "EV charging app UPI"],
  },
  {
    path: "/guides/ev-charger-types-india",
    name: "EV charger & connector types in India",
    summary: "AC vs DC charging, connectors used in India (CCS2, Type 2, Bharat AC-001/DC-001, CHAdeMO, GB/T), charger power levels 3.3-240 kW with example times, and which charger suits homes, highways and fleets.",
    sections: ["AC vs DC", "Connector types", "Power levels", "Which charger where", "FAQ"],
    answers: ["Which connector do Indian EVs use?", "What is the difference between AC and DC charging?", "Which home charger should I install?"],
    topics: ["EV charger types India", "CCS2 vs Type 2", "AC vs DC charging", "EV charging levels"],
  },
  {
    path: "/glossary",
    name: "EV charging glossary",
    summary: "Plain-English definitions of 29 EV charging terms: kW, kWh, SoC, CCS2, Type 2, OCPP, CPO, CMS, RFID, AutoCharge, UBC, sanctioned load, ToD tariff, MIDC range, CaaS, zero investment and more.",
    sections: ["A-Z terms"],
    answers: ["What is CCS2?", "What is SoC?", "What is OCPP?", "What is a CPO?"],
    topics: ["EV charging glossary", "what is CCS2", "what is OCPP", "kW vs kWh"],
  },
  {
    path: "/tamil-nadu-ev-policy",
    name: "Tamil Nadu EV policy & charging tariff",
    summary: "Tamil Nadu EV Policy 2023: 100% road tax exemption extended to 31 Dec 2027; 25% capital subsidy on charging equipment (₹10 lakh cap for first 200 public fast stations, ₹1 lakh for 500 slow, ₹2 lakh for 200 battery-swap); EV charging tariff from 1 Jul 2025 (₹6.50 solar hours, ₹9.75 peak, ₹8.10 night; HT fixed ₹304/kVA/month); 20,000 public chargers target by 2031; central rules (de-licensed charging, PM E-DRIVE). Sources cited.",
    sections: ["At a glance", "Charging incentives", "Charging tariff", "Central rules", "FAQ", "Sources"],
    answers: ["Is there road tax on EVs in Tamil Nadu?", "What subsidy does Tamil Nadu give for EV charging stations?", "What is the EV charging tariff in Tamil Nadu?"],
    topics: ["Tamil Nadu EV policy 2023", "TN EV charging subsidy", "Tamil Nadu EV road tax exemption", "Tamil Nadu EV charging tariff"],
  },
  {
    path: "/ev-charging-tamil-nadu",
    name: "Relux Electric in Tamil Nadu",
    summary: "Relux Electric's EV charging work in Tamil Nadu: ₹330 crore MoU with the Tamil Nadu Government at the Global Investors Meet (Jan 2024) for 150 fast-charging stations and 5 ultra-fast 500 kW hubs; partnership with TNGECL (Oct 2025) for 500 EV charging stations on government land; nine Greater Chennai Corporation public sites (Nov 2025) at Marina Beach, Besant Nagar Beach and city parks; 30–180 kW highway and toll-plaza chargers on the Chennai–Bengaluru, Chennai–Coimbatore, Chennai–Trichy, NH 44 and ECR corridors; live station listings by Tamil Nadu city; TN EV policy summary. Sources cited.",
    sections: ["At a glance", "What Relux has done in Tamil Nadu", "Government partnerships in the news", "GCC nine sites", "Milestones", "Stations by city", "Highway corridors", "All Tamil Nadu stations", "TN EV policy", "FAQ", "Sources"],
    answers: ["Where are Relux EV charging stations in Tamil Nadu?", "What is the TNGECL 500 EV charging station rollout?", "What did Relux Electric sign at the Tamil Nadu Global Investors Meet 2024?", "Who installed the public EV chargers at Marina Beach?"],
    topics: ["EV charging Tamil Nadu", "Relux Electric Tamil Nadu", "TNGECL EV charging stations", "Greater Chennai Corporation EV charging", "Tamil Nadu Global Investors Meet EV charging MoU", "highway EV charging Tamil Nadu"],
  },
  {
    path: "/ev-charging-station-business-tamil-nadu",
    name: "EV Charging Station Franchise in Tamil Nadu",
    summary:
      "Franchise and EMI plans for Tamil Nadu landowners: 60 kW from ₹10 lakh, 120 kW ₹20 lakh, 25% state capital subsidy, TNGECL 500-station rollout, Chennai-based team.",
    sections: ["How you can start", "Investment by model", "Why Tamil Nadu", "Where in Tamil Nadu", "In the news", "FAQ"],
    answers: ["How do I start an EV charging station business in Tamil Nadu?", "Can I start an EV charging station on EMI?", "What subsidy does Tamil Nadu give for an EV charging station franchise?"],
    topics: ["EV charging station franchise in Tamil Nadu", "EV charging business Tamil Nadu", "EV franchise Chennai", "EV charging station on EMI Tamil Nadu"],
  },
  {
    path: "/activity-hub",
    name: "Activity Hub: blogs, videos and events",
    summary: "Hub for Relux Electric's blog articles, videos and events on EV charging in India.",
    sections: ["Blogs", "Videos", "Events"],
    answers: [],
    topics: ["EV charging blog", "EV charging videos", "Relux Electric news"],
  },
  {
    path: "/franchise-verification",
    name: "Franchise verification / scam alert",
    summary: "Official Relux contacts and company registration (Relux Electric Private Limited, CIN U34202TN2022PTC150346), how genuine franchise payments work (GST billed, RTGS/bank transfer only, no cash), red flags and how to report fraud.",
    sections: ["Official details", "How a genuine franchise works", "Red flags", "FAQ"],
    answers: ["How do I verify a Relux franchise offer?", "How does Relux accept franchise payments?"],
    topics: ["Relux franchise scam", "EV charging franchise fraud", "verify Relux Electric"],
  },
  {
    path: "/solar-ev-charging-station",
    name: "Solar EV charging",
    summary: "Solar-powered EV charging: home rooftop + AC charger, solar carports, industrial solar + BESS for hospitals, offices, malls and factories; sizing at about 4 kWh per kWp per day (assumption); Tamil Nadu solar-hour tariff and net metering.",
    sections: ["Options", "Rough sizing", "Why solar suits Tamil Nadu", "FAQ"],
    answers: ["Can an EV charging station run on solar?", "How much solar do I need for EV charging?"],
    topics: ["solar EV charging station", "solar carport EV charging", "solar BESS EV charging"],
  },
  {
    path: "/business/dealership",
    name: "EV charging dealership",
    summary: "Relux dealership programme: who it is for (including non-technical entrepreneurs), five steps (budget, site, DISCOM approvals, installation, training) and dealer support; terms per plan.",
    sections: ["Five steps", "FAQ"],
    answers: ["How do I start an EV charging dealership?", "What support does a Relux dealer get?"],
    topics: ["EV charging dealership", "EV charger dealer India", "EV charging distributor"],
  },
  {
    path: "/host",
    name: "Host an EV charger (by venue)",
    summary: "Pages for hosting a Relux charger at hotels & resorts, highway restaurants & cafes, malls & retail, car dealerships, hospitals, offices & IT parks, colleges and fuel stations: dwell time, which charger fits (AC 7.4-22 kW / DC 60-120 kW), hosting models (Zero Investment, CaaS, franchise), site requirements and real Relux host examples (19 hotels and resorts, 4 restaurants and cafes and more). One page per venue at /host/{venue}.",
    sections: ["Choose your site type", "Hosting options"],
    answers: ["Can my hotel get an EV charger with zero investment?", "Which EV charger suits a highway restaurant?", "What chargers are best for an office car park?"],
    topics: ["EV charger for hotels", "EV charger for restaurants", "EV charger for malls", "EV charger for hospitals", "EV charging at petrol pumps", "host EV charging station"],
  },
  {
    path: "/impact",
    name: "EV CO2 savings in India",
    summary: "Static explainer: how much CO2 an EV saves in India, using the Central Electricity Authority grid emission factor (0.710 kg CO2/kWh, FY 2024-25) and the IPCC petrol factor (2.3 kg CO2/litre): petrol car ~153 g/km vs EV ~109 g/km at 6.5 km/kWh (about 29% less), net saving ~0.29 kg CO2 per kWh, with worked examples (one car a year, a busy station a month, a network a month), method and sources.",
    sections: ["Network totals", "Month by month", "How we calculate it", "Per kilometre", "FAQ", "Sources"],
    answers: ["How much CO2 does an electric car save in India?", "Why is the EV CO2 saving not 100%?"],
    topics: ["EV CO2 savings India", "EV vs petrol emissions India", "grid emission factor India"],
  },
];

// Highway / toll-plaza stations, detected from the station's own name and address.
export function highwayOf(name: string, address = ""): string | null {
  const text = `${name} ${address}`;
  const nh = text.match(/\b(NH|SH)[- ]?(\d+)/i);
  const named = text.match(/([A-Z][a-z]+ ?- ?[A-Z][a-z]+) Hwy/);
  if (/East Coast R(oa)?d/i.test(text)) return "East Coast Road (ECR)";
  if (named) return `${named[1].replace(/\s*-\s*/, "–")} Highway${nh ? ` (${nh[1].toUpperCase()} ${nh[2]})` : ""}`;
  if (nh) return `${nh[1].toUpperCase()} ${nh[2]}`;
  if (/toll|bypass/i.test(text)) return "Highway toll plaza / bypass";
  return null;
}

export const topicsFor = (path: string) => PAGES.find((p) => p.path === path)?.topics ?? [];
