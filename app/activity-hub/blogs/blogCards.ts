// What one card on the blogs list shows. Used by the server page (initial HTML) and by the browser refresh, so
// the full article content and subtopics of every blog are never copied into the list page.

export interface BlogApiPost {
  id: number;
  title: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  image?: string;
  alt_text?: string;
}

export interface BlogCard {
  id: number;
  slug: string;
  title: string;
  image: string;
  alt_text: string;
  summary: string;
}

const ENTITIES: Record<string, string> = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&rsquo;": "’",
  "&lsquo;": "‘",
  "&rdquo;": "”",
  "&ldquo;": "“",
  "&ndash;": "–",
  "&mdash;": "—",
  "&lt;": "<",
  "&gt;": ">",
};

function plainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, (e) => ENTITIES[e.toLowerCase()] ?? " ")
    .replace(/\s+/g, " ")
    .trim();
}

function shorten(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

function slugFor(post: BlogApiPost): string {
  const slug = post.slug?.trim();
  if (slug) return slug;
  if (!post.title) return String(post.id);
  return post.title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function toBlogCard(post: BlogApiPost): BlogCard {
  // 13 of the 48 posts have no excerpt: fall back to the start of the article text so every card has a summary.
  const summary = plainText(post.excerpt || "") || plainText(post.content || "");
  return {
    id: post.id,
    slug: slugFor(post),
    title: post.title,
    image: post.image || "",
    alt_text: post.alt_text || post.title,
    summary: shorten(summary, 220),
  };
}
