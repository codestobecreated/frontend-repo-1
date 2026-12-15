import BlogDetailClient, { type BlogDetail } from "./BlogDetailClient";
import { BASE_URL, SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, absoluteMediaUrl, breadcrumbJsonLd, fetchApiList, jsonLdHtml, slugify, fitDescription, fitTitle } from "@/app/ui/seo";
import { toBlogCard, type BlogApiPost, type BlogCard } from "../blogCards";
import type { Metadata } from "next";

// The same post is exported under its slug, title-slug and numeric id; all of them canonicalise to the real slug.
function canonicalFor(post: BlogDetail | null, slug: string) {
  const primary = post?.slug?.trim() || (post?.title ? slugify(post.title) : slug);
  return `${SITE_URL}/activity-hub/blogs/${primary}`;
}

const stripHtml = (html?: string | null) => (html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const paths: { slug: string }[] = [];
  try {
    const res = await fetch(`${BASE_URL}/api/blogs/`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      const blogs = Array.isArray(data)
        ? data
        : Array.isArray(data?.results)
        ? data.results
        : [];
      blogs.forEach((blog: any) => {
        if (blog?.slug && typeof blog.slug === "string" && blog.slug.trim().length > 0) {
          paths.push({ slug: blog.slug.trim() });
        }
        if (blog?.title && typeof blog.title === "string") {
          const titleSlug = blog.title
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, "")
            .replace(/[\s_-]+/g, "-")
            .replace(/^-+|-+$/g, "");
          if (titleSlug && titleSlug !== blog?.slug) {
            paths.push({ slug: titleSlug });
          }
        }
        if (blog?.id !== undefined && blog?.id !== null) {
          paths.push({ slug: String(blog.id) });
        }
      });
      if (paths.length > 0) {
        return paths;
      }
    }
  } catch {
    // Fallback when backend is not running during static build
  }

  return [
    { slug: "is-an-ev-charging-station-the-right-investment-for-your-land" },
    { slug: "why-ev-charging-stations-are-the-future-of-india" },
    { slug: "best-ev-charging-station-franchise-in-india" },
    { slug: "how-to-start-an-ev-charging-station-franchise-in-india" },
    { slug: "what-are-the-benefits-of-a-relux-electric-refundable-ev-charging-station-franchise" },
    { slug: "is-an-ev-charging-station-franchise-profitable-in-india" },
    { slug: "why-do-some-ev-charging-projects-fail-while-others-succeed" },
    { slug: "22" },
    { slug: "21" },
    { slug: "1" },
    { slug: "10" },
    { slug: "9" },
    { slug: "8" },
  ];
}

async function fetchBlogDetail(slug: string): Promise<BlogDetail | null> {
  const cleanSlug = decodeURIComponent(slug).trim();
  try {
    const url = new URL(`/api/blogs/${encodeURIComponent(cleanSlug)}/`, BASE_URL).toString();
    const res = await fetch(url, { cache: "no-store" });
    if (res.ok) {
      const text = await res.text();
      if (text && text.trim().length > 0) {
        return JSON.parse(text) as BlogDetail;
      }
    }
  } catch {
    // Return null fallback
  }

  // Fallback: search blog list by slug, id, or normalized title
  try {
    const listRes = await fetch(`${BASE_URL}/api/blogs/`, { cache: "no-store" });
    if (listRes.ok) {
      const data = await listRes.json();
      const list = Array.isArray(data) ? data : data?.results || [];
      const normalize = (str: string) =>
        str.toLowerCase().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
      const target = normalize(cleanSlug);

      const matched = list.find((b: any) => {
        if (String(b.id) === cleanSlug) return true;
        if (b.slug && (b.slug === cleanSlug || normalize(b.slug) === target)) return true;
        if (b.title && (normalize(b.title) === target || b.title.toLowerCase().trim() === cleanSlug.toLowerCase())) return true;
        return false;
      });
      if (matched) return matched as BlogDetail;
    }
  } catch {
    // Ignore fallback errors
  }

  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchBlogDetail(slug);
  const title = fitTitle(post?.title || (isNaN(Number(slug)) ? slug.replace(/-/g, " ") : `EV Charging Insights | Blog #${slug}`));
  const description = fitDescription(post?.excerpt || post?.content || `${title} | Relux Electric`);
  const canonical = canonicalFor(post, slug);
  const image = absoluteMediaUrl(post?.image) || OG_IMAGE_URL;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      siteName: "Relux Electric",
      publishedTime: post?.created_at,
      modifiedTime: post?.updated_at || post?.created_at,
      authors: post?.author ? [post.author] : undefined,
      images: [{ url: image }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

// "Keep reading": the 3 posts whose titles share the most topic words with this one (newest first on a tie).
// The list is fetched once per build, not once per article.
let blogListCache: Promise<BlogApiPost[]> | null = null;
const TITLE_STOP_WORDS = new Set(
  "a an and are best can do does for from guide how in india is it its of on or the to what why with you your ev charging station stations".split(" ")
);

function titleWords(title: string): Set<string> {
  return new Set(
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .split(" ")
      .filter((w) => w.length > 2 && !TITLE_STOP_WORDS.has(w))
  );
}

async function relatedPosts(post: BlogDetail): Promise<BlogCard[]> {
  if (!blogListCache || process.env.NODE_ENV !== "production") blogListCache = fetchApiList<BlogApiPost>("/api/blogs/");
  const list = await blogListCache;
  const words = titleWords(post.title);
  const ownTitle = post.title.trim().toLowerCase();
  return list
    // Some posts are copies under the same title; never suggest one of those as "keep reading".
    .filter((b) => b?.title && b.id !== post.id && b.title.trim().toLowerCase() !== ownTitle)
    .map((b, index) => ({ b, index, score: [...titleWords(b.title)].filter((w) => words.has(w)).length }))
    .sort((x, y) => y.score - x.score || x.index - y.index)
    .slice(0, 3)
    .map(({ b }) => toBlogCard(b));
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await fetchBlogDetail(slug);
  const canonical = canonicalFor(post, slug);
  const related = post?.title ? await relatedPosts(post) : [];

  const schema = post?.title
    ? {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BlogPosting",
            "@id": `${canonical}#article`,
            mainEntityOfPage: canonical,
            headline: post.title.slice(0, 110),
            description: post.excerpt || undefined,
            image: absoluteMediaUrl(post.image) || OG_IMAGE_URL,
            datePublished: post.created_at,
            dateModified: post.updated_at || post.created_at,
            author:
              post.author && !/relux/i.test(post.author)
                ? { "@type": "Person", name: post.author }
                : { "@id": ORG_ID },
            publisher: { "@id": ORG_ID },
            articleSection: post.category_name || post.category || undefined,
            keywords: post.tag || undefined,
            wordCount: stripHtml([post.content, ...(post.subtopics ?? []).map((s) => s.content)].join(" ")).split(" ").length,
            inLanguage: "en-IN",
          },
          breadcrumbJsonLd([
            { name: "Home", url: SITE_URL },
            { name: "Blogs", url: `${SITE_URL}/activity-hub/blogs` },
            { name: post.title, url: canonical },
          ]),
        ],
      }
    : null;

  return (
    <>
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(schema) }} />}
      <BlogDetailClient params={params} initialPost={post?.title ? post : null} related={related} />
    </>
  );
}

