import React from "react";
import Image from "next/image";
import { FiShield } from "react-icons/fi";

/**
 * Single headline banner for the franchise partner benefit: the text on a dark left side, a Relux station photo on the right.
 * The claim must match the Relux Electric franchise agreement.
 */
export default function HomeExclusiveBenefits() {
  return (
    <section id="partner-benefits" className="relative w-full py-10 md:py-14 bg-white font-sans">
      <style>{`
        @keyframes benefit-shine { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
        @keyframes benefit-ping { 0% { transform: scale(1); opacity: .55; } 100% { transform: scale(1.6); opacity: 0; } }
        @keyframes benefit-sweep { 0%, 55% { transform: translateX(-120%) skewX(-20deg); } 100% { transform: translateX(520%) skewX(-20deg); } }
        @media (prefers-reduced-motion: reduce) { .benefit-anim { animation: none !important; } }
      `}</style>
      <div className="w-[95%] 2xl:max-w-400 mx-auto px-4 md:px-8">
        <div className="group relative overflow-hidden rounded-2xl md:rounded-3xl bg-black min-h-[260px] md:min-h-[300px] flex items-center shadow-[0_30px_60px_-30px_rgba(0,122,54,0.6)] ring-1 ring-[#00b14f]/25">
          {/* Relux station photo on the right (same image as the Business section above, so already cached) */}
          <div aria-hidden="true" className="absolute inset-0 md:left-auto md:w-[55%]">
            <Image
              src="/images/3.webp"
              alt=""
              fill
              sizes="(min-width: 768px) 55vw, 95vw"
              className="object-cover object-[70%_30%] transition-transform duration-[2500ms] ease-out group-hover:scale-105"
            />
            {/* Blend the photo into the dark side; darker overall on phones where the text sits on top */}
            <div className="absolute inset-0 bg-black/75 md:bg-transparent md:bg-linear-to-r md:from-black md:via-black/70 md:to-black/15" />
          </div>

          {/* Glow, top line and a light sweep that crosses the banner now and then */}
          <div aria-hidden="true" className="absolute -left-24 top-1/2 -translate-y-1/2 w-[420px] h-[280px] rounded-full bg-[#00b14f]/25 blur-[110px]" />
          <div aria-hidden="true" className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-[#00e676] to-transparent" />
          <div
            aria-hidden="true"
            className="benefit-anim pointer-events-none absolute inset-y-0 left-0 w-1/5 bg-linear-to-r from-transparent via-white/10 to-transparent"
            style={{ animation: "benefit-sweep 7s ease-in-out infinite" }}
          />

          <div className="relative w-full px-5 py-10 sm:px-10 md:px-14 lg:px-20 flex flex-col md:flex-row items-center gap-6 md:gap-10 text-center md:text-left">
            {/* Guarantee seal */}
            <span aria-hidden="true" className="relative shrink-0 w-20 h-20 md:w-28 md:h-28">
              <span className="benefit-anim absolute inset-0 rounded-full border-2 border-[#00b14f]" style={{ animation: "benefit-ping 2.2s ease-out infinite" }} />
              <span className="absolute inset-0 rounded-full border border-dashed border-[#00e676]/50" />
              <span className="absolute inset-2 md:inset-3 rounded-full bg-linear-to-br from-[#00e676] to-[#007a36] flex items-center justify-center text-white shadow-[0_0_45px_rgba(0,177,79,0.65)]">
                <FiShield className="w-8 h-8 md:w-11 md:h-11" />
              </span>
            </span>

            <h2 id="investment-guarantee" className="font-bold tracking-tight text-white">
              <span className="block text-2xl sm:text-3xl lg:text-4xl 2xl:text-5xl leading-tight">
                <span className="text-[#00e676]">Only</span> Company Offers <span className="text-white/30">-</span>
              </span>
              <span className="relative mt-1 md:mt-2 inline-block whitespace-nowrap text-[length:clamp(20px,7vw,26px)] sm:text-5xl xl:text-[56px] 2xl:text-7xl leading-[1.15]">
                <span
                  className="benefit-anim bg-[linear-gradient(110deg,#00b14f_35%,#b9ffd6_50%,#00b14f_65%)] bg-[length:200%_100%] bg-clip-text text-transparent"
                  style={{ animation: "benefit-shine 4s linear infinite" }}
                >
                  Investment Guarantee
                </span>
                {/* Underline swoosh */}
                <svg aria-hidden="true" viewBox="0 0 300 12" preserveAspectRatio="none" className="absolute left-0 -bottom-2 md:-bottom-3 w-full h-2 md:h-3 text-[#00b14f]">
                  <path d="M2 9 C 80 2, 220 2, 298 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>
            </h2>
          </div>
        </div>
      </div>
    </section>
  );
}
