"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { BASE_URL } from "@/app/ui/baceurl";
import { mediaThumb } from "@/app/ui/mediaThumb";

const BACKEND_ABOUT_IMAGES = [
  { src: "/media/home_about/2_eJX1bZN.jpg", alt: "Relux Electric presenting its vision for EV charging infrastructure at India Business Conclave 2025" },
  { src: "/media/home_about/4_Pe6MSPN.jpg", alt: "Relux Electric on an EV charging industry panel at India Business Conclave 2025" },
  { src: "/media/home_about/ChatGPT_Image_May_18_2026_10_47_55_AM.webp", alt: "Relux High-Speed EV Charger" },
  { src: "/media/home_about/Jass.webp", alt: "Relux Highway Hub" },
];

type AboutImageRow = { image?: string; alt_text?: string };

// The backend keeps the original uploads (6-11 MB each), which leave the slider black while they download.
// When a compressed copy with the same file name is shipped in public/media/home_about, use that instead.
function localCopy(url: string) {
  const file = url.split("?")[0].split("/").pop() || "";
  return BACKEND_ABOUT_IMAGES.find((img) => img.src.endsWith(`/${file}`))?.src;
}

function toSlides(rows: AboutImageRow[]) {
  return rows.map((item) => {
    const rawImg = item.image || "";
    const imageUrl = rawImg.startsWith('http')
      ? rawImg
      : (rawImg.startsWith('/') ? rawImg : `/${rawImg}`);
    return {
      src: localCopy(imageUrl) ?? mediaThumb(imageUrl, 960) ?? imageUrl,
      alt: item.alt_text || "Relux Electric",
    };
  });
}

// `initialImages` comes from the build (app/home/page.tsx); the defaults below are only a fallback.
export default function HomeAbout({ initialImages }: { initialImages?: AboutImageRow[] }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [images, setImages] = useState<{ src: string, alt: string }[]>(() =>
    initialImages && initialImages.length > 0 ? toSlides(initialImages) : BACKEND_ABOUT_IMAGES
  );

  useEffect(() => {
    let isMounted = true;
    const fetchImages = async () => {
      try {
        const response = await fetch(`${BASE_URL}/api/home-about-images/`);
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data) && data.length > 0 && isMounted) {
            setImages(toSlides(data));
          }
        }
      } catch {
        // Silently retain default backend images
      }
    };

    fetchImages();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (images.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [images.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % images.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + images.length) % images.length);

  return (
    <section className="relative w-full py-12 md:py-20 bg-[#050505] overflow-hidden font-sans">
      {/* Background Glows for depth */}
      <div className="absolute top-1/2 -left-32 w-125 h-125 bg-[#00b14f]/5 blur-[120px] rounded-full pointer-events-none -translate-y-1/2" />
      <div className="absolute top-1/2 -right-32 w-125 h-125 bg-[#00b14f]/5 blur-[120px] rounded-full pointer-events-none -translate-y-1/2" />

      <div className="max-w-350 mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-10 lg:gap-24 items-stretch">

          {/* Left Side: Content Area (Full Height + Centered) */}
          <div className="relative z-10 order-1 lg:order-1 flex flex-col justify-center py-4">
            <div className="relative">
              <span className="inline-block px-0 mb-4 text-[13px] font-bold tracking-[0.25em] uppercase text-[#00b14f]">
                About
              </span>

              <h2 id="about-relux" className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 tracking-tight leading-[1.1]">
                Relux <span className="text-[#e2e8f0]">Electric</span>
              </h2>

              <div className="space-y-6 text-white/70 text-base md:text-lg leading-relaxed font-normal max-w-xl">
                <p>
                  Relux Electric Private Limited is a leading EV Charging Company in India, delivering end-to-end EV Charging Solutions for homes, businesses, and public spaces. With 1000+ installations and a growing presence across 13 states, we're helping accelerate India's shift toward reliable, accessible electric mobility.
                  From residential chargers to commercial and public charging stations, our infrastructure is built to meet MoP compliance standards while keeping pace with the country's fast-growing EV Charging Network.
                </p>
              </div>
            </div>
          </div>

          {/* Right Side: Glowing Image Slider */}
          <div className="relative order-2 lg:order-2 flex items-center">
            {images.length > 0 ? (
              <div className="relative w-full aspect-video rounded-4xl overflow-hidden group border-2 border-[#00b14f] shadow-[0_0_50px_rgba(0,177,79,0.15)] bg-linear-to-br from-[#0b2a18] via-[#0d1a12] to-[#050505]">

                {/* Image Map */}
                {images.map((image, index) => (
                  <div
                    key={index}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentSlide ? "opacity-100 scale-100" : "opacity-0 scale-105"
                      }`}
                  >
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      className="object-cover"
                      priority={index === 0}
                      unoptimized={true}
                      loading={index === 0 ? "eager" : "lazy"}
                    />
                    {/* Dark Overlay */}
                    <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent opacity-40" />
                  </div>
                ))}

                {/* Refined Slider Indicators (Elliptical) */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-30">
                  {images.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentSlide(index)}
                      className={`h-1.5 transition-all duration-500 rounded-full ${index === currentSlide
                        ? "w-8 bg-[#00b14f]"
                        : "w-2 bg-white/30 hover:bg-white/50"
                        }`}
                      aria-label={`Go to slide ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="relative w-full aspect-video rounded-4xl overflow-hidden border-2 border-[#00b14f]/20 bg-[#00b14f]/5 flex items-center justify-center">
                <span className="text-[#00b14f]/50 text-sm tracking-widest uppercase">Loading Vision...</span>
              </div>
            )}

            {/* Background dynamic glows */}
            <div className="absolute -top-8 -right-8 w-40 h-40 bg-[#00b14f]/10 blur-3xl rounded-full" />
            <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-[#00b14f]/10 blur-3xl rounded-full" />
          </div>

        </div>
      </div>
    </section>
  );
}
