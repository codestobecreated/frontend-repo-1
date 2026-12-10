"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { mediaThumb } from "@/app/ui/mediaThumb";

export interface ShortVideo {
  id: number | string;
  title: string;
  type: "youtube" | "instagram" | "mp4";
  embedUrl: string;
  originalUrl: string;
  thumbnail?: string;
}

// Turns a /api/home-shorts/ row into a playable item (YouTube Shorts, Instagram reels or direct MP4/WebM).
export function parseShort(v: { id?: number | string; title?: string; video_url?: string; embed_url?: string }): ShortVideo | null {
  const url = (v.video_url || "").trim();
  if (!url) return null;
  const title = v.title || "Relux Electric";
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|shorts\/)([a-zA-Z0-9_-]{11})/i);
  if (yt) {
    const id = yt[1];
    return {
      id: v.id ?? id,
      title,
      type: "youtube",
      embedUrl: `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&rel=0&playsinline=1&controls=1`,
      originalUrl: url,
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }
  const ig = url.match(/instagram\.com\/(?:reel|p)\/([A-Za-z0-9_-]+)/i);
  if (ig) {
    return { id: v.id ?? ig[1], title, type: "instagram", embedUrl: v.embed_url || `https://www.instagram.com/reel/${ig[1]}/embed/`, originalUrl: url };
  }
  if (/\.(mp4|webm)(\?.*)?$/i.test(url)) {
    return { id: v.id ?? url, title, type: "mp4", embedUrl: url, originalUrl: url };
  }
  return null;
}

const CHANNEL_URL = "https://www.youtube.com/@reluxelectric7550/shorts";

/**
 * Horizontal row of 9:16 short videos (several visible at once, swipe/arrow to scroll).
 * Every card is a thumbnail until tapped; only the tapped short is mounted as a player, so the page stays light.
 */
export default function ShortsFeed({ items }: { items: ShortVideo[] }) {
  const row = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState<number | null>(null);

  const scroll = (dir: 1 | -1) => {
    const el = row.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  if (items.length === 0) {
    return (
      <a
        href={CHANNEL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="relative block h-[260px] sm:h-[300px] aspect-[9/16] rounded-xl overflow-hidden bg-black group"
        aria-label="Watch Relux Electric shorts on YouTube"
      >
        <Image src="/media/hero_slides/hero_slide_1.jpg" alt="Relux Electric YouTube Shorts – EV charging videos" fill sizes="300px" className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/50" />
        <div className="absolute top-10 inset-x-4">
          <span className="text-white text-lg font-black block leading-tight">Why Choose</span>
          <span className="text-[#00e676] text-2xl font-black block leading-tight">Relux?</span>
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xl">
            <Play className="w-5 h-5 fill-white ml-0.5" />
          </span>
        </div>
        <span className="absolute bottom-3 left-3 text-white text-xs font-bold">@reluxelectric7550</span>
      </a>
    );
  }

  return (
    <div>
      <div
        ref={row}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Relux short videos"
      >
        {items.map((video, i) => (
          <div
            key={video.id}
            className="relative snap-start shrink-0 h-[260px] sm:h-[300px] aspect-[9/16] rounded-xl overflow-hidden bg-black border border-black/10 shadow-md"
          >
            {playing === i ? (
              video.type === "mp4" ? (
                <video src={video.embedUrl} className="absolute inset-0 w-full h-full object-cover" autoPlay muted loop playsInline controls />
              ) : (
                <iframe
                  src={video.embedUrl}
                  title={video.title}
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )
            ) : (
              <button type="button" onClick={() => setPlaying(i)} className="absolute inset-0 w-full h-full group text-left" aria-label={`Play: ${video.title}`}>
                {video.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mediaThumb(video.thumbnail, 640)} alt={video.title} loading="lazy" decoding="async" width={640} height={1140} className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <Image src="/media/hero_slides/hero_slide_1.jpg" alt={video.title} fill sizes="280px" className="object-cover opacity-70" />
                )}
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/40" />
                <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider text-white bg-black/50 rounded-full px-2 py-0.5">
                  {video.type === "instagram" ? "Instagram" : "YouTube"}
                </span>
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </span>
                </span>
                <span className="absolute bottom-2.5 inset-x-2.5 text-white text-[11px] font-semibold line-clamp-2">{video.title}</span>
              </button>
            )}
          </div>
        ))}
      </div>

      {items.length > 1 && (
        <div className="flex justify-end gap-2 mt-2">
          <button type="button" onClick={() => scroll(-1)} aria-label="Previous shorts" className="w-8 h-8 rounded-full bg-white text-[#00873d] hover:bg-[#00b14f] hover:text-white flex items-center justify-center shadow-xs transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="More shorts" className="w-8 h-8 rounded-full bg-white text-[#00873d] hover:bg-[#00b14f] hover:text-white flex items-center justify-center shadow-xs transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
