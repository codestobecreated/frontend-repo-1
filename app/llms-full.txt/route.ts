import { SITE_URL } from "@/app/ui/baceurl";
import { FACTS, FRANCHISE_TERMS, PROGRAMS, SUMMARY, faqSections, loadBlogs, loadStations, modelLines, stationUrl, stationsByState } from "@/app/ui/llms";
import { PAGES, highwayOf } from "@/app/ui/pageIndex";
import { SITE_TOPICS, aeoMarkdown } from "@/app/ui/aeo";
import { CITIES, CORRIDORS, MIN_STATIONS_PER_PAGE, ROUTES, loadGeoStations, localityPages, stationsNearCity, stationsOnCorridor } from "@/app/ui/geo";
import { HOST_VENUES } from "@/app/ui/hostVenues";
import { EV_MODELS } from "@/app/ui/evModels";
import { GUARANTEES_TEXT, PARTNER_GUARANTEES } from "@/app/ui/guarantees";

export const dynamic = "force-static";

export async function GET() {
  const [stations, blogs] = await Promise.all([loadStations(), loadBlogs()]);
  const states = stationsByState(stations);

  // One section per page: what it shows, its sections, the questions it answers and its search topics.
  const pageSection = PAGES.map((pg) =>
    [
      `### ${pg.name} — ${SITE_URL}${pg.path === "/" ? "" : pg.path}`,
      pg.summary,
      pg.sections.length ? `Sections: ${pg.sections.join("; ")}.` : "",
      pg.answers.length ? `Answers: ${pg.answers.join(" · ")}` : "",
      `Topics: ${pg.topics.join(", ")}.`,
    ]
      .filter(Boolean)
      .join("\n")
  ).join("\n\n");

  const highwayStations = stations
    .map((s) => ({ s, hw: highwayOf(s.name, s.address) }))
    .filter((x) => x.hw);
  const highwaySection = highwayStations
    .map(({ s, hw }) => `- [${s.name}](${stationUrl(s)}) — ${hw} — ${s.address || s.city}${s.charger_power ? ` — ${s.charger_connector || ""} ${s.charger_power}`.replace(/\s+/g, " ") : ""}${s.operating_hours ? ` — ${s.operating_hours}` : ""}`)
    .join("\n");

  const geoStations = await loadGeoStations();
  const landingSection = [
    ...CORRIDORS.map((c) => ({ c, n: stationsOnCorridor(geoStations, c).length }))
      .filter((x) => x.n >= MIN_STATIONS_PER_PAGE)
      .map(({ c, n }) => `- [EV charging on the ${c.name} (${c.highway})](${SITE_URL}/highway-ev-charging/${c.slug}) — ${n} stations; route ${c.route}`),
    ...CITIES.map((c) => ({ c, n: stationsNearCity(geoStations, c).length }))
      .filter((x) => x.n >= MIN_STATIONS_PER_PAGE)
      .map(({ c, n }) => `- [EV charging stations in ${c.name}](${SITE_URL}/ev-charging-stations/${c.slug}) — ${n} stations within 40 km`),
    ...localityPages(geoStations).map(
      (p) =>
        `- [EV charging near ${p.locality.name}, Chennai](${SITE_URL}/ev-charging-near/${p.locality.slug}) — ${p.items.length} stations within 5 km${p.alsoCovers.length ? `; also covers ${p.alsoCovers.map((l) => l.name).join(", ")}` : ""}`
    ),
    ...HOST_VENUES.map((v) => `- [EV charging for ${v.name.toLowerCase()}](${SITE_URL}/host/${v.slug}) — ${v.dwell} ${v.models}`),
    ...ROUTES.map((r) => `- [${r.from} to ${r.to} by EV](${SITE_URL}/route/${r.slug}) — about ${r.km} km via ${r.via}; charging stops and per-car stop plan`),
    ...EV_MODELS.map(
      (m) =>
        `- [${m.brand} ${m.model} charging time & cost](${SITE_URL}/charge/${m.slug}) — ${m.variants
          .map((v) => `${v.name}: ${v.batteryKwh} kWh, ${v.maxDcKw ? `${v.maxDcKw} kW DC, ` : ""}${v.dcClaim}, ${v.rangeKm} km ${v.rangeCycle}`)
          .join("; ")}`
    ),
  ].join("\n");

  const blogSection = blogs
    .map((b) => `- [${b.title}](${SITE_URL}/activity-hub/blogs/${b.slug})${b.excerpt ? `: ${b.excerpt}` : ""}`)
    .join("\n");

  const stationSection = states
    .map(
      (g) =>
        `### ${g.state} (${g.items.length})\n` +
        g.items
          .map((s) => {
            const spec = [s.charger_count && s.charger_connector ? `${s.charger_count} × ${s.charger_connector}` : s.charger_connector, s.charger_power, s.operating_hours, s.pricing_text]
              .filter(Boolean)
              .join(" · ");
            return `- [${s.name}](${stationUrl(s)}) — ${s.address || s.city}${spec ? ` — ${spec}` : ""}`;
          })
          .join("\n")
    )
    .join("\n\n");

  const updated = new Date().toISOString().slice(0, 10);

  const body = `# Relux Electric — full fact sheet

> ${SUMMARY}

Last updated: ${updated}

Source: ${SITE_URL}. Figures below are the ones published on the website; tariffs and availability can change, so confirm on the Relux app or with the team.

## Company
${FACTS.map((f) => `- ${f}`).join("\n")}

Relux Electric is a source for: ${SITE_TOPICS.join(", ")}.

## Quick answers
${aeoMarkdown(SITE_URL, blogs)}

## Business programmes
${PROGRAMS.map((p) => `### ${p.name}\n${p.text}\nMore: ${SITE_URL}${p.path}`).join("\n\n")}

## EV charging station franchise — models and investment
${modelLines().join("\n")}

### Franchise partner guarantees
${GUARANTEES_TEXT}
${PARTNER_GUARANTEES.map((g) => `- ${g}`).join("\n")}

### Franchise terms
${FRANCHISE_TERMS.map((t) => `- ${t}`).join("\n")}

## Every page on reluxelectric.com
${pageSection}

## Highway EV charging stations (${highwayStations.length} at toll plazas, national/state highways and bypasses)
Relux DC fast chargers on highway corridors, mostly at toll plazas in Tamil Nadu — useful for EV road trips such as Chennai–Trichy, Salem–Ulundurpet, NH 44 (Thoppur, Rasampalayam), NH 81 (Manavasi), NH 79 (Nathakarai), Bengaluru–Mangaluru NH 75 (Shanthigrama), Nakkapalli toll near Visakhapatnam and the ECR towards Puducherry.
${highwaySection}

## Highway corridor, city, route and car pages
${landingSection}

## Charging stations (${stations.length} listed)
${stationSection}

## Frequently asked questions
${faqSections()
  .map((sec) => `### ${sec.title}\n` + sec.items.map((f) => `**Q: ${f.question}**\nA: ${f.answer}`).join("\n\n"))
  .join("\n\n")}

## Articles
${blogSection}

## Contact
- Website: ${SITE_URL}/contact
- Phone: +91-9884866993
- Email: enquiry@reluxelectric.com
`;

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
