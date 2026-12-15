"use client";

import React, { useState, useEffect, useRef, use } from "react";
import Link from "next/link";
import { FiArrowLeft, FiArrowRight, FiCheck, FiChevronRight, FiClock, FiInfo, FiLink, FiList } from "react-icons/fi";
import { FaLinkedinIn, FaWhatsapp } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { BASE_URL, SITE_URL } from "@/app/ui/baceurl";
import { mediaThumb } from "@/app/ui/mediaThumb";
import { BlogCardView } from "../BlogsListClient";
import type { BlogCard } from "../blogCards";

interface Subtopic {
  id?: number;
  order: number;
  title: string;
  content: string;
  pro_tip?: string | null;
}

export interface BlogDetail {
  alt_text?: string;
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  content: string;
  image?: string | null;
  category?: string | null;
  category_name?: string | null;
  author?: string | null;
  tag?: string | null;
  created_at: string;
  updated_at?: string;
  subtopics?: Subtopic[];
}

const FALLBACK_IMAGE = "/blog/blog_img.webp";
// Space the fixed navbar takes at the top, so a section jumped to is not hidden under it.
const NAV_OFFSET = 110;

// Tables get a scrolling, rounded wrapper so a wide table never stretches the page on a phone.
function articleHtml(html: string): string {
  return html.replace(/<table\b/gi, '<div class="rx-table"><table').replace(/<\/table>/gi, "</table></div>");
}

function readingMinutes(post: BlogDetail): number {
  const html = [post.content, ...(post.subtopics ?? []).map((s) => s.content)].join(" ");
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function sectionId(sub: Subtopic, index: number): string {
  return `subtopic-${sub.order || index + 1}`;
}

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET + 10, behavior: "smooth" });
  history.replaceState(null, "", `#${id}`);
}

function TocLinks({ subtopics, active, compact }: { subtopics: Subtopic[]; active?: string; compact?: boolean }) {
  return (
    <ol className={compact ? "space-y-1" : "space-y-0.5"}>
      {subtopics.map((sub, index) => {
        const id = sectionId(sub, index);
        const isActive = active === id;
        return (
          <li key={sub.id ?? index}>
            <a
              href={`#${id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(id);
              }}
              aria-current={isActive ? "location" : undefined}
              className={`flex gap-3 border-l-2 py-2 pl-4 text-sm leading-snug transition-colors ${
                isActive
                  ? "border-[#00b14f] font-semibold text-[#00964a]"
                  : "border-slate-200 text-slate-500 hover:border-slate-400 hover:text-slate-900"
              }`}
            >
              <span className={`tabular-nums ${isActive ? "text-[#00b14f]" : "text-slate-400"}`}>
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{sub.title}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export default function BlogDetailClient({
  params,
  initialPost = null,
  related = [],
}: {
  params: Promise<{ slug: string }>;
  initialPost?: BlogDetail | null;
  related?: BlogCard[];
}) {
  const unwrappedParams = use(params);
  const slug = unwrappedParams.slug;

  // Posts resolved at build time render straight into the static HTML, so crawlers see the article.
  const [post, setPost] = useState<BlogDetail | null>(initialPost);
  const [loading, setLoading] = useState(!initialPost);
  const [copied, setCopied] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const articleRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const tocBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchPost = async () => {
      try {
        if (!initialPost) setLoading(true);
        const cleanSlug = decodeURIComponent(slug).trim();

        // 1. Try direct fetch by slug or ID
        try {
          const res = await fetch(`${BASE_URL}/api/blogs/${encodeURIComponent(cleanSlug)}/`, {
            cache: "no-store",
          });
          if (res.ok) {
            const text = await res.text();
            if (text && text.trim().length > 0) {
              const data = JSON.parse(text);
              if (data && data.title && isMounted) {
                setPost(data);
                return;
              }
            }
          }
        } catch {
          // Fall through to list lookup
        }

        // 2. Fallback: Search all blogs from backend API by slug, title, or ID
        try {
          const listRes = await fetch(`${BASE_URL}/api/blogs/`, { cache: "no-store" });
          if (listRes.ok) {
            const listData = await listRes.json();
            const list = Array.isArray(listData) ? listData : listData.results || [];
            
            const normalize = (str: string) =>
              str.toLowerCase().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");

            const targetNorm = normalize(cleanSlug);

            const matched = list.find((b: any) => {
              if (String(b.id) === cleanSlug) return true;
              if (b.slug && (b.slug === cleanSlug || normalize(b.slug) === targetNorm)) return true;
              if (b.title && (normalize(b.title) === targetNorm || b.title.toLowerCase().trim() === cleanSlug.toLowerCase())) return true;
              return false;
            });

            if (matched && isMounted) {
              // Try fetching full detail using matched.slug if available
              if (matched.slug) {
                try {
                  const detailRes = await fetch(`${BASE_URL}/api/blogs/${encodeURIComponent(matched.slug)}/`, { cache: "no-store" });
                  if (detailRes.ok) {
                    const detailData = await detailRes.json();
                    if (detailData && detailData.title && isMounted) {
                      setPost(detailData);
                      return;
                    }
                  }
                } catch {
                  // Use matched item directly
                }
              }
              setPost(matched);
              return;
            }
          }
        } catch {
          // Backend offline
        }
      } catch (err) {
        console.error("Failed to fetch blog post:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchPost();
    return () => {
      isMounted = false;
    };
  }, [slug, initialPost]);


  // Reading progress bar and the "On this page" highlight both follow the scroll position.
  useEffect(() => {
    if (!post) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const article = articleRef.current;
      if (!article) return;
      const rect = article.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;

      let current = "";
      article.querySelectorAll<HTMLElement>("[data-toc-section]").forEach((section) => {
        if (section.getBoundingClientRect().top <= NAV_OFFSET + 40) current = section.id;
      });
      setActiveSection(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [post]);

  // Keep the highlighted entry visible inside the sidebar list (it scrolls on its own for long articles).
  useEffect(() => {
    const box = tocBoxRef.current;
    const link = box?.querySelector<HTMLElement>("a[aria-current]");
    if (!box || !link) return;
    const top = link.offsetTop; // the box is the positioned parent, so this is measured inside it
    if (top < box.scrollTop || top + link.offsetHeight > box.scrollTop + box.clientHeight) {
      box.scrollTo({ top: top - box.clientHeight / 3 });
    }
  }, [activeSection]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split("#")[0]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked (e.g. not https): nothing to do.
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#050505] text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-[#00b14f] border-t-transparent" />
          <p className="text-xs font-bold uppercase tracking-widest text-white/50">Loading article…</p>
        </div>
      </main>
    );
  }

  if (!post) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#050505] px-6 pb-20 pt-32 text-center text-white">
        <h1 className="mb-4 text-3xl font-bold">Article not found</h1>
        <p className="mb-8 text-white/60">This article may have moved. Browse all our EV charging guides instead.</p>
        <Link
          href="/activity-hub/blogs"
          className="inline-flex items-center gap-2 rounded-full bg-[#00b14f] px-6 py-3 text-sm font-bold text-white hover:bg-[#009643]"
        >
          <FiArrowLeft /> All articles
        </Link>
      </main>
    );
  }

  const subtopics = post.subtopics && post.subtopics.length > 0 ? post.subtopics : [];
  const image = post.image
    ? post.image.startsWith("http")
      ? post.image
      : `${BASE_URL}${post.image.startsWith("/") ? "" : "/"}${post.image}`
    : FALLBACK_IMAGE;
  const image960 = post.image ? mediaThumb(image, 960) : "";
  const minutes = readingMinutes(post);
  const pageUrl = `${SITE_URL}/activity-hub/blogs/${post.slug || slug}`;
  const shareText = encodeURIComponent(post.title);
  const shareUrl = encodeURIComponent(pageUrl);
  const shareLinks = [
    { label: "Share on WhatsApp", href: `https://wa.me/?text=${shareText}%20${shareUrl}`, Icon: FaWhatsapp },
    { label: "Share on LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`, Icon: FaLinkedinIn },
    { label: "Share on X", href: `https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`, Icon: FaXTwitter },
  ];

  return (
    <main className="min-h-screen bg-[#f6f8f7] font-sans text-slate-900">
      {/* Reading progress */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[200] h-[3px]" aria-hidden="true">
        <div ref={progressRef} className="h-full origin-left scale-x-0 bg-[#00b14f]" />
      </div>

      {/* Hero */}
      <header className="relative overflow-hidden bg-[#050505] pb-32 pt-32 text-white md:pb-44 md:pt-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-48 left-1/2 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-[#00b14f]/[0.13] blur-[130px]"
        />
        <div className="relative mx-auto max-w-4xl px-5 text-center">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center justify-center gap-1.5 text-xs font-medium text-white/50">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <FiChevronRight className="h-3.5 w-3.5" />
              </li>
              <li>
                <Link href="/activity-hub/blogs" className="transition-colors hover:text-white">
                  Blogs
                </Link>
              </li>
            </ol>
          </nav>

          <h1 className="mt-6 text-[2rem] font-bold leading-[1.15] tracking-tight sm:text-4xl md:text-5xl md:leading-[1.12]">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="mx-auto mt-6 max-w-3xl text-base leading-relaxed text-white/65 md:text-lg">{post.excerpt}</p>
          )}

          <div data-md-skip className="mt-8 flex flex-wrap items-center justify-center gap-2.5 text-xs font-semibold text-white/70">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5">
              <FiClock className="h-3.5 w-3.5 text-[#00b14f]" /> {minutes} min read
            </span>
            {subtopics.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5">
                <FiList className="h-3.5 w-3.5 text-[#00b14f]" /> {subtopics.length} sections
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Cover image, overlapping the hero */}
      <div className="relative z-10 mx-auto -mt-24 max-w-5xl px-5 md:-mt-32">
        <div className="overflow-hidden rounded-2xl border border-black/5 bg-black shadow-[0_40px_80px_-40px_rgba(0,0,0,0.55)] md:rounded-3xl">
          <img
            src={image}
            srcSet={image960 && image960 !== image ? `${image960} 960w, ${image} 1600w` : undefined}
            sizes="(min-width: 1024px) 984px, 100vw"
            alt={post.alt_text || post.title}
            width={1344}
            height={756}
            fetchPriority="high"
            decoding="async"
            className="aspect-video h-auto w-full object-contain"
            onError={(e) => {
              if (!e.currentTarget.src.endsWith(FALLBACK_IMAGE)) {
                e.currentTarget.removeAttribute("srcset");
                e.currentTarget.src = FALLBACK_IMAGE;
              }
            }}
          />
        </div>
      </div>

      {/* Article + sidebar */}
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-12 md:pt-16 lg:grid-cols-[minmax(0,1fr)_290px] lg:gap-14">
        <article ref={articleRef} className="min-w-0">
          {subtopics.length > 0 && (
            <details data-md-skip className="group mb-10 rounded-2xl border border-slate-200 bg-white lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-bold text-slate-900 [&::-webkit-details-marker]:hidden">
                <span className="inline-flex items-center gap-2">
                  <FiList className="h-4 w-4 text-[#00b14f]" /> On this page
                  <span className="font-medium text-slate-400">({subtopics.length})</span>
                </span>
                <FiChevronRight className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-90" />
              </summary>
              <div className="border-t border-slate-100 px-3 pb-3 pt-2">
                <TocLinks subtopics={subtopics} compact />
              </div>
            </details>
          )}

          {post.content && (
            <div className="rx-article" dangerouslySetInnerHTML={{ __html: articleHtml(post.content) }} />
          )}

          {subtopics.map((sub, index) => {
            const id = sectionId(sub, index);
            const divided = index > 0 || Boolean(post.content);
            return (
              <section
                key={sub.id ?? index}
                id={id}
                data-toc-section
                className={divided ? "mt-12 border-t border-slate-200 pt-12" : ""}
              >
                <div className="flex items-start gap-4">
                  <span aria-hidden="true" className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00b14f] text-sm font-bold tabular-nums text-white shadow-[0_10px_24px_-10px_rgba(0,177,79,0.8)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2 className="text-[1.45rem] font-bold leading-snug tracking-tight text-slate-900 md:text-[1.75rem]">
                    {sub.title}
                  </h2>
                </div>

                <div className="rx-article mt-6" dangerouslySetInnerHTML={{ __html: articleHtml(sub.content) }} />

                {sub.pro_tip && (
                  <div className="mt-7 flex items-start gap-3 rounded-2xl border border-[#00b14f]/25 bg-[#00b14f]/[0.06] p-5">
                    <FiInfo className="mt-0.5 h-5 w-5 shrink-0 text-[#00b14f]" />
                    <div className="text-[15px] leading-relaxed text-slate-700">
                      <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#00964a]">Pro tip</span>
                      {sub.pro_tip.replace(/^pro tip:\s*/i, "")}
                    </div>
                  </div>
                )}
              </section>
            );
          })}

          {/* Call to action */}
          <div className="relative mt-16 overflow-hidden rounded-3xl bg-[#050505] p-7 text-white md:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#00b14f]/25 blur-[90px]"
            />
            <div className="relative">
              <h2 className="text-2xl font-bold leading-snug md:text-[1.75rem]">
                Your EV Charging Business Deserves a Partner Who Shows Up Every Single Day
              </h2>
              <p className="mt-4 max-w-2xl leading-relaxed text-white/65">
                At Relux Electric, we build reliable, high-uptime charging hubs with turnkey execution, smart CMS software,
                and full operational support across India.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/business/franchise"
                  className="inline-flex items-center gap-2 rounded-full bg-[#00b14f] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#009643]"
                >
                  Start Your Franchise Today <FiArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-bold text-white transition-colors hover:border-white/50"
                >
                  Talk to our team
                </Link>
              </div>
            </div>
          </div>

          {/* Share */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-5 border-t border-slate-200 pt-8">
            <Link
              href="/activity-hub/blogs"
              className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 transition-colors hover:text-[#00964a]"
            >
              <FiArrowLeft className="h-4 w-4" /> All articles
            </Link>
            <div className="flex items-center gap-2">
              <span className="mr-1 text-sm font-semibold text-slate-500">Share</span>
              {shareLinks.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  aria-label={label}
                  title={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#00b14f] hover:bg-[#00b14f] hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
              <button
                type="button"
                onClick={copyLink}
                aria-label="Copy link"
                title="Copy link"
                className={`flex h-10 items-center justify-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
                  copied
                    ? "border-[#00b14f] bg-[#00b14f] text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-[#00b14f] hover:text-[#00964a]"
                }`}
              >
                {copied ? <FiCheck className="h-4 w-4" /> : <FiLink className="h-4 w-4" />}
                {copied ? "Copied" : "Copy link"}
              </button>
            </div>
          </div>
        </article>

        {/* Sidebar (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 space-y-6">
            {subtopics.length > 0 && (
              <nav aria-label="On this page" className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="mb-3 px-1 text-xs font-bold uppercase tracking-wider text-slate-900">On this page</p>
                <div ref={tocBoxRef} className="relative max-h-[calc(100vh-24rem)] overflow-y-auto pr-1">
                  <TocLinks subtopics={subtopics} active={activeSection} />
                </div>
              </nav>
            )}
            <div className="relative overflow-hidden rounded-2xl bg-[#050505] p-6 text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#00b14f]/25 blur-[60px]"
              />
              <div className="relative">
                <p className="text-lg font-bold leading-snug">Own an EV charging station</p>
                <p className="mt-2 text-sm leading-relaxed text-white/60">
                  Franchise and zero-investment models with full setup and operations support.
                </p>
                <Link
                  href="/business/franchise"
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#00b14f] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#009643]"
                >
                  Explore franchise <FiArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Related articles */}
      {related.length > 0 && (
        <section className="bg-[#050505] py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-5">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-2xl font-bold text-white md:text-3xl">Keep reading</h2>
              <Link
                href="/activity-hub/blogs"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#00b14f] transition-colors hover:text-white"
              >
                All articles <FiArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((card) => (
                <BlogCardView key={card.id} post={card} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
