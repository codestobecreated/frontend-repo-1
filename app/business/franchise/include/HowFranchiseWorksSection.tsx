"use client";

import React from "react";
import Link from "next/link";

const steps = [
  {
    number: "01",
    title: "Choose Location & Site Evaluation",
    description:
      "Identify a suitable location for your EV charging station. Relux evaluates your site based on space availability, location potential, and business requirements.",
  },
  {
    number: "02",
    title: "Business Model & Approval",
    description:
      "Choose a flexible EV charging station business model tailored to your location and investment needs. Finalize the commercial terms and business agreement with Relux.",
  },
  {
    number: "03",
    title: "Installation",
    description:
      "Relux manages the EV charging station installation, equipment setup, testing, and commissioning to get your charging station ready for operations.",
  },
  {
    number: "04",
    title: "Launch & Start Earning",
    description:
      "Launch your EV charging station on the Relux network. Generate revenue through EV charging services while benefiting from operational support and business assistance.",
  },
];

export default function HowFranchiseWorksSection() {
  return (
    <section
      className="w-full py-16 md:py-24 bg-black font-poppins border-t border-white/5 overflow-hidden"
      style={{ fontFamily: '"Poppins", "Poppins Fallback", var(--font-poppins), sans-serif' }}
    >
      <div className="w-full max-w-6xl mx-auto px-6 md:px-12">
        {/* Header */}
        <div className="mb-14 max-w-full text-center">
          <h2 className="text-3xl md:text-5xl font-black text-white uppercase mb-3 max-w-4xl break-words">
            HOW THE RELUX <span className="text-[#00b14f]">FRANCHISE WORKS</span>
          </h2>
          <p className="text-white/70 text-base md:text-lg max-w-3xl">
            How to Start an EV Charging Station Business
          </p>
        </div>

        {/* Intro Paragraph */}
        <div className="mb-14 max-w-3xl mx-auto">
          <p className="text-white/80 text-base md:text-[17px] leading-relaxed">
            Starting an EV charging station franchise in India with Relux is simple. With the right location, entrepreneurs, property owners, and investors can partner with us at Relux to establish a{" "}
            <Link
              href="https://reluxelectric.com/activity-hub/blogs/top-ev-charging-companies-in-india-2026"
              className="text-[#00b14f] hover:text-[#00e676] underline"
            >
              top EV charging station
            </Link>{" "}
            with a structured investment model.
          </p>
        </div>

        {/* 4 Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-14">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="border-l-2 border-[#00b14f] pl-6 py-4"
            >
              <div className="text-[#00b14f] text-sm font-black uppercase tracking-wider mb-2">
                {step.number}
              </div>
              <h3 className="text-lg md:text-xl font-black text-white mb-3">
                {step.title}
              </h3>
              <p className="text-white/70 text-base leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* Closing Paragraph */}
        <div className="max-w-3xl mx-auto mb-10">
          <p className="text-white/80 text-base md:text-[17px] leading-relaxed border-l-2 border-white/20 pl-6 py-4">
            Relux makes entering the EV charging industry more accessible with flexible business models, refundable investment options, guaranteed monthly income models, and{" "}
            <Link
              href="https://reluxelectric.com/activity-hub/blogs/can-you-buy-an-ev-charging-station-on-emi-in-india"
              className="text-[#00b14f] hover:text-[#00e676] underline"
            >
              EMI facilities
            </Link>
            , subject to the selected plan and applicable terms.
          </p>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <p className="text-white font-semibold text-base md:text-lg mb-2">
            Looking to start an EV charging station business in India?
          </p>
          <p className="text-white/70 text-base mb-6">
            Partner with Relux and explore a business model tailored to your location and investment goals.
          </p>
        </div>
      </div>
    </section>
  );
}
