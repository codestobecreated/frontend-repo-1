"use client";

import React from "react";

const investmentItems = [
  {
    title: "CHARGING EQUIPMENT",
    desc: "The charging hardware selected for your location and required capacity.",
  },
  {
    title: "ELECTRICAL INFRASTRUCTURE",
    desc: "Power infrastructure required to safely support the charging setup.",
  },
  {
    title: "SITE & CIVIL WORK",
    desc: "The physical setup required to make the location ready for charging operations.",
  },
  {
    title: "SOFTWARE & CONNECTIVITY",
    desc: "CMS and network connectivity for monitoring, payments and station management.",
  },
  {
    title: "INSTALLATION & COMMISSIONING",
    desc: "Technical execution from setup through station commissioning.",
  },
  {
    title: "OPERATIONS & SUPPORT",
    desc: "Ongoing technical assistance and support after the station goes live.",
  },
];

export default function WhatAreYouInvestingIn() {
  return (
    <section
      className="w-full py-16 md:py-24 bg-black text-white font-poppins border-t border-white/10 overflow-hidden"
      style={{ fontFamily: '"Poppins", "Poppins Fallback", var(--font-poppins), sans-serif' }}
    >
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#00b14f]/5 blur-[140px] rounded-full pointer-events-none" />

      <div className="w-full max-w-6xl mx-auto px-5 relative z-10">

        {/* Section Header */}
        <div className="flex flex-col gap-3 max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 max-w-full mb-2">
            <span className="w-6 h-px bg-[#00b14f] shrink-0" />
            <span className="text-[#00b14f] text-[11px] font-black uppercase tracking-[0.35em]">
              What are you investing in?
            </span>
            <span className="w-6 h-px bg-[#00b14f] shrink-0" />
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white uppercase tracking-tight leading-[1.1] max-w-4xl break-words">
            NOT JUST A <span className="text-[#00b14f]">CHARGER.</span>
          </h2>

          <div className="mt-6 text-white/70 text-[16px] font-normal leading-relaxed max-w-3xl mx-auto space-y-5">
            <p>
              Invest in One of India’s Top EV Charging Network for a Sustainable Future
            </p>
            <p>
              By investing in a Relux EV charging station franchise, you are doing more than establishing an EV charging business—you are contributing to the growth of electric mobility and sustainable transportation in India.
            </p>
            <p>
              Relux helps expand accessible and reliable EV charging infrastructure, making it easier for electric vehicle owners to adopt cleaner transportation. Every charging station contributes to the development of India’s EV ecosystem, supports reduced dependence on fossil fuels, and helps move towards a lower-carbon future.
            </p>
            <p>
              With a Relux EV charging station franchise, your investment goes beyond charging infrastructure. It represents an opportunity to participate in India’s growing EV industry while supporting cleaner air, healthier communities, and a more sustainable future.
            </p>
          </div>
        </div>

        {/* 6 Investment Components Grid */}
        {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          {investmentItems.map((item, idx) => (
            <div
              key={idx}
              className="relative overflow-hidden bg-gradient-to-b from-white/[0.05] to-white/[0.02] border border-white/10 rounded-2xl p-6 md:p-8 flex flex-col justify-between hover:bg-white/[0.08] hover:border-[#00b14f]/50 transition-all duration-300 group shadow-lg hover:shadow-[#00b14f]/10"
            > */}
              {/* Top hover border glow */}
              {/* <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00b14f] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" /> */}

              {/* Ambient background glow */}
              {/* <div className="absolute -bottom-10 -right-10 w-36 h-36 bg-[#00b14f]/5 rounded-full blur-2xl group-hover:bg-[#00b14f]/15 transition-all duration-500 pointer-events-none" />

              <div className="relative z-10 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold tracking-widest text-[#00b14f] bg-[#00b14f]/10 border border-[#00b14f]/25 px-3 py-1 rounded-full uppercase">
                    0{idx + 1}
                  </span>
                </div>

                <h3 className="text-base md:text-lg font-black text-white uppercase tracking-wider group-hover:text-[#00b14f] transition-colors leading-snug">
                  {item.title}
                </h3>

                <p className="text-white/70 text-xs md:text-sm font-medium leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div> */}

        </div>
    </section>
  );
}
