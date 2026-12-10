import type { MetadataRoute } from "next";

export const dynamic = "force-static";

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

export default function robots(): MetadataRoute.Robots {
  const allowAll = { allow: "/", disallow: DISALLOWED };

  return {
    rules: [
      { userAgent: "*", ...allowAll },
      { userAgent: GOOGLE, ...allowAll },
      { userAgent: OPENAI, ...allowAll },
      { userAgent: PERPLEXITY, ...allowAll },
      { userAgent: OTHER_AI, ...allowAll },
    ],
    sitemap: "https://reluxelectric.com/sitemap.xml",
  };
}
