"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { FiArrowRight, FiSearch, FiX } from "react-icons/fi";
import { motion } from "framer-motion";
import { BASE_URL } from "@/app/ui/baceurl";
import { mediaThumb } from "@/app/ui/mediaThumb";
import { toBlogCard, type BlogApiPost, type BlogCard } from "./blogCards";

// Full API shape of a blog post (the page and the refresh only keep what a card shows, see blogCards.ts).
export interface BlogPost extends BlogApiPost {
  created_at: string;
  author: string;
  read_time: string;
  tag: string;
}

type PaginatedResponse<T> = {
  count?: number;
  next?: string | null;
  results?: T[];
};

const PAGE_SIZE = 12;
const FALLBACK_IMAGE = "/blog/blog_img.webp";

function getApiItems<T>(data: unknown): T[] {
  if (Array.isArray(data)) {
    return data as T[];
  }

  if (data && typeof data === "object") {
    const paginated = data as PaginatedResponse<T>;
    return Array.isArray(paginated.results) ? paginated.results : [];
  }

  return [];
}

async function fetchAllApiItems<T>(path: string, signal?: AbortSignal): Promise<T[]> {
  const items: T[] = [];
  let url: string | null = new URL(path, BASE_URL).toString();

  while (url) {
    const currentUrl = url;
    const response: Response = await fetch(currentUrl, { cache: "no-store", signal });

    if (!response.ok) {
      throw new Error(`Failed to fetch ${currentUrl}: ${response.status}`);
    }

    const data = await response.json();
    items.push(...getApiItems<T>(data));
    url =
      data && typeof data === "object" && "next" in data && typeof data.next === "string"
        ? new URL(data.next, BASE_URL).toString()
        : null;
  }

  return items;
}

// Lower-case, punctuation and dashes turned into single spaces, for search matching.
function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function imageUrl(image: string, width: 640 | 960): string {
  if (!image) return FALLBACK_IMAGE;
  const absolute = image.startsWith("http") ? image : `${BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
  return mediaThumb(absolute, width) || absolute;
}

function showFallbackImage(e: React.SyntheticEvent<HTMLImageElement>) {
  if (!e.currentTarget.src.endsWith(FALLBACK_IMAGE)) e.currentTarget.src = FALLBACK_IMAGE;
}

// Every card image is shown at one size, 16:9 (the latest article's image is 1344x756). The image is absolutely
// positioned so a taller photo cannot stretch its box, and object-cover fills the box.
function FeaturedCard({ post }: { post: BlogCard }) {
  return (
    <Link
      href={`/activity-hub/blogs/${post.slug}`}
      className="group grid overflow-hidden rounded-3xl border border-white/[0.07] bg-[#0d0d0d] transition-colors duration-300 hover:border-[#00b14f]/40 lg:grid-cols-[1.15fr_1fr]"
    >
      <div className="relative aspect-video overflow-hidden bg-black">
        <img
          src={imageUrl(post.image, 960)}
          alt={post.alt_text}
          width={960}
          height={540}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          onError={showFallbackImage}
        />
      </div>
      <div className="flex flex-col justify-center p-6 md:p-8 lg:p-10">
        <span className="w-fit rounded-full bg-[#00b14f]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#00b14f]">
          Featured article
        </span>
        <h2 className="mt-4 text-2xl font-bold leading-tight text-white transition-colors group-hover:text-[#00b14f] md:text-3xl">
          {post.title}
        </h2>
        {post.summary && (
          <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-white/60 md:text-base">{post.summary}</p>
        )}
        <span className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-[#00b14f] px-5 py-2.5 text-sm font-bold text-white transition-[gap] duration-300 group-hover:gap-3">
          Read article <FiArrowRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}

export function BlogCardView({ post, hidden }: { post: BlogCard; hidden?: boolean }) {
  return (
    <Link
      href={`/activity-hub/blogs/${post.slug}`}
      // Cards past "Show more" stay in the HTML (hidden), so every article link is still there for crawlers.
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0d0d0d] transition-all duration-300 hover:-translate-y-1 hover:border-[#00b14f]/40 hover:shadow-[0_18px_40px_-22px_rgba(0,177,79,0.45)] ${hidden ? "hidden" : ""}`}
    >
      <div className="relative aspect-video shrink-0 overflow-hidden bg-black">
        <img
          src={imageUrl(post.image, 640)}
          alt={post.alt_text}
          width={640}
          height={360}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          onError={showFallbackImage}
        />
      </div>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <h3 className="line-clamp-3 text-[17px] font-bold leading-snug text-white transition-colors group-hover:text-[#00b14f] md:text-lg">
          {post.title}
        </h3>
        {post.summary && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/55">{post.summary}</p>}
        <span className="mt-auto inline-flex items-center gap-2 pt-5 text-xs font-bold uppercase tracking-wider text-[#00b14f]">
          Read article <FiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

export default function BlogsListClient({ initialPosts = [] }: { initialPosts?: BlogCard[] }) {
  // Posts fetched at build time render straight into the static HTML; the effect below refreshes them.
  const [blogPosts, setBlogPosts] = useState<BlogCard[]>(initialPosts);
  const [loading, setLoading] = useState(initialPosts.length === 0);
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const hasInitialPosts = useRef(initialPosts.length > 0);

  useEffect(() => {
    // Cancelled when the page is left, so leaving mid-refresh is not reported as "Failed to fetch".
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        const blogs = await fetchAllApiItems<BlogPost>("/api/blogs/", controller.signal);
        setBlogPosts(blogs.map(toBlogCard));
      } catch (error) {
        if (controller.signal.aborted) return;
        if (hasInitialPosts.current) {
          // The page already shows the posts built into it; a failed refresh only means they may be slightly old.
          console.warn("Blogs refresh failed; showing the posts from the page.", error);
        } else {
          console.error("Error fetching blogs data:", error);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, []);

  const search = normalize(query);
  const matches = useMemo(() => {
    if (!search) return blogPosts;
    // Every typed word must appear in the title or summary, in any order ("zero investment" also finds
    // "zero-investment" and "investment ... zero").
    const words = search.split(" ");
    return blogPosts.filter((p) => {
      const text = normalize(`${p.title} ${p.summary}`);
      return words.every((w) => text.includes(w));
    });
  }, [blogPosts, search]);
  const [featured, ...rest] = blogPosts;
  const gridPosts = search ? matches : rest;
  const shownCount = search ? gridPosts.length : Math.min(visible, gridPosts.length);
  const remaining = gridPosts.length - shownCount;

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080808] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#00b14f] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs font-black uppercase tracking-widest text-white/40">Loading Knowledge Hub...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white font-[family-name:var(--font-poppins)]">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-white/5 bg-gradient-to-b from-[#00b14f10] to-[#080808] pb-12 pt-24 md:pt-28">
        <div className="absolute left-1/2 top-0 h-full w-full -translate-x-1/2 bg-[radial-gradient(circle_at_center,#00b14f15,transparent_70%)]" />
        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-black uppercase leading-[0.95] tracking-tighter text-white md:text-5xl"
          >
            Relux Electric <span className="text-[#00b14f]">Insights</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-white/60 md:text-base"
          >
            Guides on EV charging franchises, zero-investment hosting, charging technology and the growth of electric
            mobility across India.
          </motion.p>

          <div className="relative mx-auto mt-8 max-w-xl">
            <FiSearch className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles…"
              aria-label="Search articles"
              className="w-full rounded-full border border-white/10 bg-white/[0.04] py-3.5 pl-12 pr-12 text-sm text-white placeholder:text-white/35 outline-none transition-colors focus:border-[#00b14f]/60 focus:bg-white/[0.06] [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/50 transition-colors hover:text-white"
              >
                <FiX className="h-4 w-4" />
              </button>
            )}
          </div>
          <p className="mt-4 text-xs text-white/35">
            {search ? `${matches.length} of ${blogPosts.length} articles` : `${blogPosts.length} articles`}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 md:py-20">
        {!search && featured && (
          <div className="mb-10 md:mb-12">
            <FeaturedCard post={featured} />
          </div>
        )}

        {search && (
          <div className="mb-8 border-b border-white/5 pb-5">
            <h2 className="text-xl font-bold text-white md:text-2xl">Search results</h2>
          </div>
        )}

        {gridPosts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {gridPosts.map((post, i) => (
              <BlogCardView key={post.id ?? i} post={post} hidden={i >= shownCount} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/[0.07] bg-[#0d0d0d] px-6 py-16 text-center">
            <p className="text-white/70">No articles match &ldquo;{query.trim()}&rdquo;.</p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-5 rounded-full border border-[#00b14f]/50 px-5 py-2 text-sm font-bold text-[#00b14f] transition-colors hover:bg-[#00b14f]/10"
            >
              Clear search
            </button>
          </div>
        )}

        {remaining > 0 && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              // One click shows every remaining article.
              onClick={() => setVisible(gridPosts.length)}
              className="rounded-full border border-[#00b14f]/50 px-7 py-3 text-sm font-bold text-[#00b14f] transition-colors hover:bg-[#00b14f] hover:text-white"
            >
              Show more articles ({remaining} more)
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
