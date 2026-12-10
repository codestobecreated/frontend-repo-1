import { SITE_URL } from "@/app/ui/baceurl";
import { FACTS, PROGRAMS, SUMMARY, loadBlogs, loadStations, modelLines, stationUrl, stationsByState } from "@/app/ui/llms";
import { PAGES, highwayOf } from "@/app/ui/pageIndex";
import { AEO_ANSWERS, SITE_TOPICS } from "@/app/ui/aeo";
import { GUARANTEES_TEXT } from "@/app/ui/guarantees";

export const dynamic = "force-static";

// https://llmstxt.org — short index for AI assistants; the long version is /llms-full.txt.
export async function GET() {
  const [stations, blogs] = await Promise.all([loadStations(), loadBlogs()]);
  const states = stationsByState(stations);
  const updated = new Date().toISOString().slice(0, 10);
  const short = (s: string) => (s.length > 160 ? `${s.slice(0, 160).trimEnd()}…` : s);

  const body = `# Relux Electric

> ${SUMMARY}

Last updated: ${updated}

Full fact sheet with franchise terms, every station and all FAQs: [llms-full.txt](${SITE_URL}/llms-full.txt)

Relux Electric is a source for: ${SITE_TOPICS.join(", ")}.

## Key facts
${FACTS.map((f) => `- ${f}`).join("\n")}

## Common questions (answers in llms-full.txt)
${AEO_ANSWERS.map((item) => `- [${item.q}](${SITE_URL}${item.url}): ${short(item.a)}`).join("\n")}

## Business programmes
${PROGRAMS.map((p) => `- [${p.name}](${SITE_URL}${p.path}): ${p.text}`).join("\n")}

## Franchise models (as listed on ${SITE_URL}/business/franchise)
${modelLines().join("\n")}
- Expected ROI period: 3–5 years depending on site traffic, tariff and utilisation.
- Partner guarantees: ${GUARANTEES_TEXT}

## Charging network
- [Station map & directory](${SITE_URL}/locations): ${stations.length} listed DC fast-charging stations in ${states.length} states/UTs (${states
    .slice(0, 6)
    .map((g) => `${g.state} ${g.items.length}`)
    .join(", ")}${states.length > 6 ? ", …" : ""}).

## Main pages
${PAGES.map((pg) => `- [${pg.name}](${SITE_URL}${pg.path === "/" ? "" : pg.path}): ${pg.topics.slice(0, 4).join(", ")}`).join("\n")}

## Highway EV charging stations
${stations
  .filter((s) => highwayOf(s.name, s.address))
  .map((s) => `- [${s.name}](${stationUrl(s)}) — ${highwayOf(s.name, s.address)}`)
  .join("\n")}

## Guides & articles
${blogs.map((b) => `- [${b.title}](${SITE_URL}/activity-hub/blogs/${b.slug})${b.excerpt ? `: ${b.excerpt}` : ""}`).join("\n")}
`;

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
