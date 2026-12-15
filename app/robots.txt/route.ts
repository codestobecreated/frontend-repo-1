export const dynamic = "force-static";

// robots.txt is written by hand here (not with Next's MetadataRoute.Robots helper) because that helper cannot
// output the Content-Signal line. Groups, bots, Allow/Disallow and Sitemap are the same as before.

// Content Signals (https://contentsignals.org): how crawlers may use the site's content once they have it.
//   search   - search index and classic results (links and short excerpts)
//   ai-input - real-time AI answers / grounding (ChatGPT search, Perplexity, Google AI answers)
//   ai-train - training or fine-tuning AI models
// Change the values here; the line is written into every group below.
const CONTENT_SIGNAL = "search=yes, ai-input=yes, ai-train=yes";

// Private/back-office areas: hidden from every crawler.
const DISALLOWED = ["/api/", "/admin/", "/admin-panel/", "/admin-panel", "/agent-panel", "/founder-panel"];

// User-agent tokens exactly as published by each vendor. Each named group gets the same "allow everything
// except DISALLOWED" rule, so a crawler that looks for its own token (and ignores "*") still finds permission.
//
// Google — https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers
const GOOGLE = [
  "Googlebot", // Search, Images, Video, News, Discover
  "Googlebot-Image",
  "Googlebot-Video",
  "Googlebot-News",
  "Google-InspectionTool", // Search Console URL Inspection / Rich Results Test
  "GoogleOther",
  "GoogleOther-Image",
  "GoogleOther-Video",
  "Google-CloudVertexBot", // Vertex AI Agents (site-owner requested)
  "Google-Extended", // control token: allows Google AI (Gemini) training/grounding use; not a crawler itself
];

// OpenAI — https://developers.openai.com/api/docs/bots
const OPENAI = [
  "OAI-SearchBot", // ChatGPT search results (allow = site can appear in ChatGPT search)
  "GPTBot", // training crawler for OpenAI foundation models
  "ChatGPT-User", // user-triggered fetch; robots.txt may not apply, listed for clarity
  "OAI-AdsBot", // visits ad landing pages only
];

// Perplexity — https://docs.perplexity.ai/docs/resources/perplexity-crawlers
const PERPLEXITY = [
  "PerplexityBot", // Perplexity search index; not used for model training
  "Perplexity-User", // user-triggered fetch; generally ignores robots.txt, listed for clarity
];

// Other AI search / answer engines (kept from the previous policy).
const OTHER_AI = [
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Claude-Web",
  "Bingbot",
  "DuckAssistBot",
  "MistralAI-User",
  "YouBot",
  "CCBot",
  "Applebot",
  "Applebot-Extended",
  "Amazonbot",
  "Bytespider",
  "Meta-ExternalAgent",
  "Cohere-AI",
];

const GROUPS: string[][] = [["*"], GOOGLE, OPENAI, PERPLEXITY, OTHER_AI];

function robotsTxt(): string {
  const header = [
    "# Relux Electric - reluxelectric.com",
    "#",
    "# Content signals (https://contentsignals.org) state how content collected from this site may be used:",
    "#   search   = building a search index and showing search results (links and short excerpts)",
    "#   ai-input = feeding content into AI models for real-time answers (retrieval, grounding)",
    "#   ai-train = training or fine-tuning AI models",
    "# yes = allowed, no = not allowed. Each group below carries the same signal.",
    "",
  ];
  // Each crawler follows only the most specific group that names it, so every group repeats the full rule set.
  const groups = GROUPS.map((agents) =>
    [
      ...agents.map((ua) => `User-Agent: ${ua}`),
      `Content-Signal: ${CONTENT_SIGNAL}`,
      "Allow: /",
      ...DISALLOWED.map((path) => `Disallow: ${path}`),
      "",
    ].join("\n"),
  );
  return [...header, ...groups, "Sitemap: https://reluxelectric.com/sitemap.xml", ""].join("\n");
}

export function GET() {
  return new Response(robotsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
