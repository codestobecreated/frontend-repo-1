"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Megaphone,
  FileText,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { FaYoutube } from "react-icons/fa6";
import { BASE_URL } from "@/app/ui/baceurl";
import ShortsFeed from "./shorts-feed";
import { mediaThumb } from "@/app/ui/mediaThumb";

// Interfaces
interface FeedItem {
  id: string | number;
  title: string;
  category: string;
  date?: string;
  image: string;
  slug?: string;
  link?: string;
  excerpt?: string;
  alt?: string;
}

interface ParsedVideoItem {
  id: number | string;
  title: string;
  type: "youtube" | "instagram" | "mp4";
  embedUrl: string;
  originalUrl: string;
  thumb?: string;
}

// Fallback Default Updates Data
const DEFAULT_UPDATES: FeedItem[] = [
  {
    id: "art-feat",
    category: "EV CHARGING",
    title: "The Future of EV Charging in India",
    excerpt:
      "From smart stations to a cleaner planet — explore how EV charging is shaping a sustainable future.",
    date: "12 Oct 2026",
    image: "/media/blogs/Super_Hub.jpg",
    link: "/activity-hub/blogs",
  },
  {
    id: "up-1",
    category: "FRANCHISE OPENINGS",
    title: "Relux Franchise Now Open in Coimbatore",
    date: "12 Oct 2026",
    image: "/franchise/120 kW.webp",
    link: "/business/franchise",
  },
  {
    id: "up-2",
    category: "EVENTS",
    title: "Relux EV Expo 2026 - A Grand Success",
    date: "08 Oct 2026",
    image: "/about/relux_website_img.webp",
    link: "/activity-hub/blogs",
  },
  {
    id: "up-3",
    category: "BRANCH OPENINGS",
    title: "New Branch Opening - Tiruppur",
    date: "04 Oct 2026",
    image: "/images/relux-electric-tamilnadu-banner.webp",
    link: "/locations",
  },
  {
    id: "up-4",
    category: "ANNOUNCEMENTS",
    title: "Relux Partners with Tamil Nadu Government",
    date: "29 Sep 2026",
    image: "/media/zero_land_photos/Relux.jpg.jpeg",
    link: "/activity-hub/blogs",
  },
  {
    id: "up-5",
    category: "NETWORK UPDATES",
    title: "EV Charging Network Crosses 100+ Stations",
    date: "25 Sep 2026",
    image: "/media/blogs/Super_Hub.jpg",
    link: "/locations",
  },
  {
    id: "up-6",
    category: "BUSINESS",
    title: "Why EV Charging is a High-Yield Investment",
    date: "22 Sep 2026",
    image: "/media/blogs/hyper_charging.jpg",
    link: "/activity-hub/blogs",
  },
  {
    id: "up-7",
    category: "TECHNOLOGY",
    title: "Fast DC Chargers vs AC Chargers: What You Need to Know",
    date: "18 Sep 2026",
    image: "/media/blogs/silent_revolution.jpg",
    link: "/activity-hub/blogs",
  },
];

const getArticleImage = (img?: string) => {
  if (!img) return "/blog/blog_img.webp";
  if (img.startsWith("http://") || img.startsWith("https://")) return img;
  if (img.startsWith("/images/") || img.startsWith("/about/") || img.startsWith("/franchise/")) return img;
  const clean = img.startsWith("/") ? img : `/${img}`;
  const finalPath = clean.startsWith("/media/") ? clean : `/media${clean}`;
  return `${BASE_URL}${finalPath}`;
};

// Raw API rows -> display items. Used for the build-time data (server) and the in-browser refresh alike.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ApiRow = any;

function parseShorts(list: ApiRow[]): ParsedVideoItem[] {
  const parsed: ParsedVideoItem[] = [];
  for (const v of list) {
    const url = (v.video_url || "").trim();
    if (!url) continue;

    const ytMatch = url.match(
      /(?:youtu\.be\/|youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|shorts\/)([a-zA-Z0-9_-]{11})/i
    );
    if (ytMatch) {
      const id = ytMatch[1];
      parsed.push({
        id: v.id || id,
        title: v.title || "Why Choose Relux?",
        type: "youtube",
        embedUrl: `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&rel=0&playsinline=1&controls=0`,
        originalUrl: url,
        thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      });
      continue;
    }

    const igMatch = url.match(/instagram\.com\/(?:reel|reels|p)\/([a-zA-Z0-9_-]+)/i);
    if (igMatch) {
      parsed.push({
        id: v.id || igMatch[1],
        title: v.title || "Why Choose Relux?",
        type: "instagram",
        embedUrl: `https://www.instagram.com/reel/${igMatch[1]}/embed/`,
        originalUrl: url,
      });
      continue;
    }

    if (url.match(/\.(mp4|webm)(\?.*)?$/i)) {
      parsed.push({
        id: v.id || url,
        title: v.title || "Why Choose Relux?",
        type: "mp4",
        embedUrl: url,
        originalUrl: url,
      });
    }
  }
  return parsed;
}

function parseArticles(list: ApiRow[]): FeedItem[] {
  return list.map((a) => ({
    id: a.id,
    title: a.title,
    category: (a.author || "ARTICLE").toUpperCase(),
    image: getArticleImage(a.image),
    alt: a.alt_text || undefined,
    link: "/activity-hub/videos#articles-insights",
    date: a.created_at,
  }));
}

function parseUpdates(list: ApiRow[]): FeedItem[] {
  return list.map((u) => ({
    id: u.id,
    title: u.title,
    category: (u.category || "ANNOUNCEMENTS").toUpperCase(),
    excerpt: u.excerpt || "",
    image: getArticleImage(u.image_url || u.image),
    alt: u.alt_text || undefined,
    link: u.link || "/activity-hub/blogs",
    date: u.date_formatted || (u.created_at ? new Date(u.created_at).toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: 'numeric' }) : ""),
  }));
}

async function fetchList(path: string): Promise<ApiRow[] | null> {
  try {
    const res = await fetch(`${BASE_URL}${path}`);
    if (!res.ok) return null;
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.results || [];
    return Array.isArray(list) ? list : null;
  } catch {
    return null;
  }
}

export type HomeNewsInitial = { shorts?: ApiRow[]; articles?: ApiRow[]; updates?: ApiRow[] };

/**
 * `initial` is fetched at build time in app/home/page.tsx, so all three blocks are in the static HTML
 * (no empty block while the browser loads). The effect below refreshes them with the latest backend data.
 */
export default function HomeNewsMarquee({ initial }: { initial?: HomeNewsInitial }) {
  const [videoItems, setVideoItems] = useState<ParsedVideoItem[]>(() => parseShorts(initial?.shorts ?? []));
  const [articleList, setArticleList] = useState<FeedItem[]>(() => parseArticles(initial?.articles ?? []));
  const [articlesLoading, setArticlesLoading] = useState(!initial?.articles);
  const [updatesList, setUpdatesList] = useState<FeedItem[]>(() => {
    const fromBuild = parseUpdates(initial?.updates ?? []);
    return fromBuild.length > 0 ? fromBuild : DEFAULT_UPDATES;
  });
  const [updatesLoading, setUpdatesLoading] = useState(!initial?.updates);

  useEffect(() => {
    let isMounted = true;
    fetchList("/api/home-shorts/").then((list) => {
      if (!isMounted || !list) return;
      const parsed = parseShorts(list);
      if (parsed.length > 0) setVideoItems(parsed);
    });
    fetchList("/api/articles/").then((list) => {
      if (!isMounted) return;
      if (list) setArticleList(parseArticles(list));
      setArticlesLoading(false);
    });
    fetchList("/api/latest-updates/").then((list) => {
      if (!isMounted) return;
      if (list && list.length > 0) setUpdatesList(parseUpdates(list));
      setUpdatesLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Ensure enough items so Block 1 height is > 650px to guarantee zero bottom gap in marquee
  const repeatedArticles = React.useMemo(() => {
    if (articleList.length === 0) return [];
    const minItemsNeeded = 8;
    const repeatCount = Math.max(1, Math.ceil(minItemsNeeded / articleList.length));
    const result: FeedItem[] = [];
    for (let i = 0; i < repeatCount; i++) {
      result.push(...articleList);
    }
    return result;
  }, [articleList]);

  // Updates row repeats the list so the horizontal loop never shows a gap
  const repeatedUpdates = React.useMemo(() => {
    if (updatesList.length === 0) return [];
    const repeatCount = Math.max(1, Math.ceil(6 / updatesList.length));
    const result: FeedItem[] = [];
    for (let i = 0; i < repeatCount; i++) {
      result.push(...updatesList);
    }
    return result;
  }, [updatesList]);

  return (
    <section className="relative w-full py-10 md:py-12 bg-white text-zinc-900 font-sans overflow-hidden">
      {/* Local Keyframe Styles for Smooth Continuous Loop */}
      <style>{`
        @keyframes horizontalScrollLoop {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .horizontal-scroll-track {
          animation: horizontalScrollLoop 45s linear infinite;
        }
        .group\\/marquee:hover .horizontal-scroll-track,
        .group\\/marquee:active .horizontal-scroll-track,
        .horizontal-scroll-track:hover,
        .horizontal-scroll-track:active {
          animation-play-state: paused;
        }
      `}</style>
      <div className="w-[95%] max-w-[1440px] mx-auto px-3 sm:px-6 relative z-10 space-y-6 md:space-y-8">

        {/* ======================================================== */}
        {/* 1. TOP HEADER */}
        {/* ======================================================== */}
        {/* Title on the left, description on the right on wide screens (no empty band beside the title) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 lg:gap-12">
          <div className="space-y-2">
            <span className="text-[#00b14f] text-xs sm:text-sm md:text-[13px] font-bold tracking-[0.25em] uppercase block">
              LATEST NEWS &amp; UPDATES
            </span>
            <h2 id="whats-new" className="text-3xl sm:text-4xl md:text-5xl font-bold text-zinc-900 tracking-tight leading-[1.15]">
              What's New at <span className="text-[#00b14f]">Relux</span>
            </h2>
          </div>
          {/* Description hidden for now (kept in code, uncomment to show again)
          <div className="lg:max-w-md lg:pb-1.5">
            <p className="text-zinc-500 text-xs sm:text-sm leading-relaxed font-normal">
              Get the latest updates on our franchise openings, events, company announcements, and expanding EV charging network across India.
            </p>
            <div className="w-12 h-1 bg-[#00b14f] rounded-full mt-3" />
          </div>
          */}
        </div>

        {/* ======================================================== */}
        {/* 2. STACKED BLOCKS: Latest Updates -> YouTube Shorts -> Articles */}
        {/* ======================================================== */}
        <div className="flex flex-col gap-6">

          {/* ------------------------------------------------------ */}
          {/* BLOCK 3 (shown last): LATEST ARTICLES (horizontal auto-scroll) */}
          {/* ------------------------------------------------------ */}
          <div className="order-3 bg-white rounded-[2rem] border border-zinc-200/80 p-5 sm:p-6 shadow-[0_10px_35px_rgba(0,0,0,0.03)] flex flex-col">
            {/* Card Header */}
            <div className="flex items-start justify-between gap-3 mb-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#e6f8ee] text-[#00b14f] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="articles-insights" className="text-lg sm:text-xl font-bold text-zinc-900 tracking-tight leading-snug">
                    Articles
                  </h3>
                  <p className="text-xs sm:text-[13px] text-zinc-500 font-normal leading-normal mt-0.5">
                    Insights, guides and updates to help you understand the EV revolution.
                  </p>
                </div>
              </div>

              <Link
                href="/activity-hub/videos#articles-insights"
                aria-label="View all articles"
                className="w-9 h-9 rounded-full bg-[#f4fbf7] hover:bg-[#00b14f] text-[#00b14f] hover:text-white flex items-center justify-center transition-colors shrink-0"
              >
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Articles Row - Continuous Auto-Scroll Loop */}
            <div className="relative overflow-hidden group/marquee">
              {repeatedArticles.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center text-zinc-400">
                  <FileText className="w-8 h-8 mb-2 opacity-30 text-[#00b14f]" />
                  <p className="text-xs">
                    {articlesLoading ? "Loading articles..." : "No articles published yet."}
                  </p>
                </div>
              ) : (
                <>
                  {/* Soft Gradient Mask for smooth top/bottom blend */}
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white via-white/80 to-transparent z-10" />
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white via-white/80 to-transparent z-10" />

                  {/* Scrolling track: 2 identical contiguous blocks for infinite seamless loop */}
                  <div className="horizontal-scroll-track flex w-max will-change-transform">
                    {/* Block 1 */}
                    <div className="flex gap-3 pr-3 shrink-0">
                      {repeatedArticles.map((item, idx) => (
                        <Link
                          key={`b1-${item.id}-${idx}`}
                          href="/activity-hub/videos#articles-insights"
                          className="group/item flex items-center gap-3.5 w-[280px] sm:w-[330px] shrink-0 hover:bg-zinc-50/80 rounded-2xl p-2.5 transition-colors border border-zinc-100"
                        >
                          {/* Thumbnail */}
                          <div className="relative w-20 h-14 sm:w-22 sm:h-15 rounded-xl overflow-hidden bg-zinc-100 shrink-0">
                            <Image
                              src={mediaThumb(item.image, 320) || "/blog/blog_img.webp"}
                              alt={item.alt || item.title}
                              fill
                              sizes="90px"
                              className="object-cover group-hover/item:scale-105 transition-transform duration-500"
                              onError={(e) => {
                                (e.currentTarget as any).src = "/blog/blog_img.webp";
                              }}
                            />
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0 pr-1">
                            <span className="text-[11px] font-bold text-[#00b14f] uppercase tracking-wider block mb-1 truncate">
                              {item.category}
                            </span>
                            {item.date && (
                              <time dateTime={item.date} className="text-[10px] text-zinc-500 block mb-1">
                                {item.date}
                              </time>
                            )}
                            <h4 className="text-sm sm:text-[15px] font-bold text-zinc-900 leading-snug line-clamp-2 group-hover/item:text-[#00b14f] transition-colors">
                              {item.title}
                            </h4>
                          </div>

                          {/* Circle Arrow */}
                          <div className="w-7 h-7 rounded-full bg-zinc-50 border border-zinc-200/80 text-zinc-400 group-hover/item:bg-[#00b14f] group-hover/item:text-white group-hover/item:border-[#00b14f] flex items-center justify-center shrink-0 transition-colors">
                            <ChevronRight className="w-3.5 h-3.5" />
                          </div>
                        </Link>
                      ))}
                    </div>

                    {/* Block 2 (Exact duplicate clone for zero-gap seamless continuous scroll) */}
                    <div aria-hidden="true" className="flex gap-3 pr-3 shrink-0">
                      {repeatedArticles.map((item, idx) => (
                        <Link
                          key={`b2-${item.id}-${idx}`}
                          tabIndex={-1}
                          href="/activity-hub/videos#articles-insights"
                          className="group/item flex items-center gap-3.5 w-[280px] sm:w-[330px] shrink-0 hover:bg-zinc-50/80 rounded-2xl p-2.5 transition-colors border border-zinc-100"
                        >
                          {/* Thumbnail */}
                          <div className="relative w-20 h-14 sm:w-22 sm:h-15 rounded-xl overflow-hidden bg-zinc-100 shrink-0">
                            <Image
                              src={mediaThumb(item.image, 320) || "/blog/blog_img.webp"}
                              alt={item.alt || item.title}
                              fill
                              sizes="90px"
                              className="object-cover group-hover/item:scale-105 transition-transform duration-500"
                              onError={(e) => {
                                (e.currentTarget as any).src = "/blog/blog_img.webp";
                              }}
                            />
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0 pr-1">
                            <span className="text-[11px] font-bold text-[#00b14f] uppercase tracking-wider block mb-1 truncate">
                              {item.category}
                            </span>
                            {item.date && (
                              <time dateTime={item.date} className="text-[10px] text-zinc-500 block mb-1">
                                {item.date}
                              </time>
                            )}
                            <h4 className="text-sm sm:text-[15px] font-bold text-zinc-900 leading-snug line-clamp-2 group-hover/item:text-[#00b14f] transition-colors">
                              {item.title}
                            </h4>
                          </div>

                          {/* Circle Arrow */}
                          <div className="w-7 h-7 rounded-full bg-zinc-50 border border-zinc-200/80 text-zinc-400 group-hover/item:bg-[#00b14f] group-hover/item:text-white group-hover/item:border-[#00b14f] flex items-center justify-center shrink-0 transition-colors">
                            <ChevronRight className="w-3.5 h-3.5" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>

                </>
              )}
            </div>
          </div>

          {/* ------------------------------------------------------ */}
          {/* BLOCK 1: LATEST UPDATES (horizontal auto-scroll, same style as Articles) */}
          {/* ------------------------------------------------------ */}
          <div className="order-1 bg-white rounded-[2rem] border border-zinc-200/80 p-5 sm:p-6 shadow-[0_10px_35px_rgba(0,0,0,0.03)] flex flex-col">
            {/* Card Header */}
            <div className="flex items-start justify-between gap-3 mb-3.5 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#e6f8ee] text-[#00b14f] flex items-center justify-center shrink-0">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="latest-updates" className="text-lg sm:text-xl font-bold text-zinc-900 tracking-tight leading-snug">
                    Latest Updates
                  </h3>
                  <p className="text-xs sm:text-[13px] text-zinc-500 font-normal leading-normal mt-0.5">
                    Franchise openings, events, branch launches, announcements and network updates.
                  </p>
                </div>
              </div>

              <Link
                href="/activity-hub/blogs"
                aria-label="View all updates"
                className="w-9 h-9 rounded-full bg-[#f4fbf7] hover:bg-[#00b14f] text-[#00b14f] hover:text-white flex items-center justify-center transition-colors shrink-0"
              >
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Updates Row - Continuous Auto-Scroll Loop (pauses on hover) */}
            <div className="relative overflow-hidden group/marquee">
              {repeatedUpdates.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center text-zinc-400">
                  <Megaphone className="w-8 h-8 mb-2 opacity-30 text-[#00b14f]" />
                  <p className="text-xs">{updatesLoading ? "Loading updates..." : "No updates published yet."}</p>
                </div>
              ) : (
                <>
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white via-white/80 to-transparent z-10" />
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white via-white/80 to-transparent z-10" />
                  <div className="horizontal-scroll-track flex w-max will-change-transform">
                    <div className="flex gap-3 pr-3 shrink-0">
                      {repeatedUpdates.map((item, idx) => (
                        <Link
                          key={`u1-${item.id}-${idx}`}
                          href={`/latest-updates/${item.id}`}
                          className="group/item flex items-center gap-3.5 w-[280px] sm:w-[330px] shrink-0 hover:bg-zinc-50/80 rounded-2xl p-2.5 transition-colors border border-zinc-100"
                        >
                          <div className="relative w-20 h-14 sm:w-22 sm:h-15 rounded-xl overflow-hidden bg-zinc-100 shrink-0">
                            <Image
                              src={mediaThumb(item.image, 320) || "/blog/blog_img.webp"}
                              alt={item.alt || item.title}
                              fill
                              sizes="90px"
                              className="object-cover group-hover/item:scale-105 transition-transform duration-500"
                              onError={(e) => {
                                (e.currentTarget as any).src = "/blog/blog_img.webp";
                              }}
                            />
                            {idx === 0 && (
                              <span className="absolute top-1 left-1 bg-[#00b14f] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase">New</span>
                            )}
                          </div>

                          <div className="flex-1 min-w-0 pr-1">
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <span className="text-[11px] font-bold text-[#00b14f] uppercase tracking-wider block truncate">
                                {item.category}
                              </span>
                              {item.date && <span className="text-[10px] text-zinc-400 shrink-0">{item.date}</span>}
                            </div>
                            <h4 className="text-sm sm:text-[15px] font-bold text-zinc-900 leading-snug line-clamp-2 group-hover/item:text-[#00b14f] transition-colors">
                              {item.title}
                            </h4>
                          </div>

                          <div className="w-7 h-7 rounded-full bg-zinc-50 border border-zinc-200/80 text-zinc-400 group-hover/item:bg-[#00b14f] group-hover/item:text-white group-hover/item:border-[#00b14f] flex items-center justify-center shrink-0 transition-colors">
                            <ChevronRight className="w-3.5 h-3.5" />
                          </div>
                        </Link>
                      ))}
                    </div>
                    <div aria-hidden="true" className="flex gap-3 pr-3 shrink-0">
                      {repeatedUpdates.map((item, idx) => (
                        <Link
                          key={`u2-${item.id}-${idx}`}
                          tabIndex={-1}
                          href={`/latest-updates/${item.id}`}
                          className="group/item flex items-center gap-3.5 w-[280px] sm:w-[330px] shrink-0 hover:bg-zinc-50/80 rounded-2xl p-2.5 transition-colors border border-zinc-100"
                        >
                          <div className="relative w-20 h-14 sm:w-22 sm:h-15 rounded-xl overflow-hidden bg-zinc-100 shrink-0">
                            <Image
                              src={mediaThumb(item.image, 320) || "/blog/blog_img.webp"}
                              alt={item.alt || item.title}
                              fill
                              sizes="90px"
                              className="object-cover group-hover/item:scale-105 transition-transform duration-500"
                              onError={(e) => {
                                (e.currentTarget as any).src = "/blog/blog_img.webp";
                              }}
                            />
                            {idx === 0 && (
                              <span className="absolute top-1 left-1 bg-[#00b14f] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase">New</span>
                            )}
                          </div>

                          <div className="flex-1 min-w-0 pr-1">
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <span className="text-[11px] font-bold text-[#00b14f] uppercase tracking-wider block truncate">
                                {item.category}
                              </span>
                              {item.date && <span className="text-[10px] text-zinc-400 shrink-0">{item.date}</span>}
                            </div>
                            <h4 className="text-sm sm:text-[15px] font-bold text-zinc-900 leading-snug line-clamp-2 group-hover/item:text-[#00b14f] transition-colors">
                              {item.title}
                            </h4>
                          </div>

                          <div className="w-7 h-7 rounded-full bg-zinc-50 border border-zinc-200/80 text-zinc-400 group-hover/item:bg-[#00b14f] group-hover/item:text-white group-hover/item:border-[#00b14f] flex items-center justify-center shrink-0 transition-colors">
                            <ChevronRight className="w-3.5 h-3.5" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* ------------------------------------------------------ */}
          {/* BLOCK 2 (shown second): YOUTUBE SHORTS (several shorts in a scrollable row) */}
          {/* ------------------------------------------------------ */}
          <div className="order-2 bg-[#eef9f2] rounded-[2rem] border border-[#d2f3df] p-5 sm:p-6 shadow-[0_10px_35px_rgba(0,177,79,0.04)] flex flex-col">
            {/* Card Header */}
            <div className="flex items-center justify-between mb-3.5 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-xs">
                  <FaYoutube className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 id="youtube-shorts" className="text-base sm:text-lg font-bold text-zinc-900 tracking-tight leading-tight">
                    YouTube Shorts
                  </h3>
                  <span className="text-xs sm:text-[13px] font-semibold text-[#00873d] block mt-0.5">
                    Why Choose Relux?
                  </span>
                </div>
              </div>

              <a
                href="https://www.youtube.com/@reluxelectric7550"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View on YouTube"
                className="w-9 h-9 rounded-full bg-white text-[#00873d] hover:bg-[#00b14f] hover:text-white flex items-center justify-center transition-colors shadow-xs"
              >
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <ShortsFeed
              items={videoItems.map((v) => ({ ...v, thumbnail: v.thumb }))}
            />
          </div>

        </div>

      </div>
    </section>
  );
}
