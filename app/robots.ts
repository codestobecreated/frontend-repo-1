import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const disallowed = ["/api/", "/admin/", "/admin-panel/", "/admin-panel", "/agent-panel", "/founder-panel"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: disallowed,
      },
      {
        // AI search & answer-engine crawlers, named explicitly so blanket "block AI" defaults elsewhere don't apply.
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "Claude-SearchBot",
          "Claude-User",
          "Claude-Web",
          "PerplexityBot",
          "Perplexity-User",
          "Google-CloudVertexBot",
          "Bingbot",
          "DuckAssistBot",
          "MistralAI-User",
          "YouBot",
          "CCBot",
          "Google-Extended",
          "Applebot-Extended",
          "Amazonbot",
          "Bytespider",
          "Meta-ExternalAgent",
          "Cohere-AI",
        ],
        allow: "/",
        disallow: disallowed,
      },
    ],
    sitemap: "https://reluxelectric.com/sitemap.xml",
  };
}
