"use client";

import React from "react";
import { ShieldCheck, Zap, Wrench, BadgeCheck, CreditCard, TrendingUp, AlertCircle } from "lucide-react";

const terms = [
  {
    icon: ShieldCheck,
    title: "We will provide feasibility guidance.",
    desc: "RELUX will first assess the proposed site and provide feasibility guidance. Revenue outcomes will depend on actual site performance.",
  },
  {
    icon: Zap,
    title: "Chargers are to be sourced exclusively through RELUX.",
    desc: "Canopy, visual identity, and overall setup must follow RELUX CI standards.",
  },
  {
    icon: Wrench,
    title: "Two-year warranty & maintenance.",
    desc: "Maintenance and warranty coverage will be provided by RELUX for an initial 2 years from the date of purchase.",
  },
  {
    icon: BadgeCheck,
    title: "Only approved RELUX branding may be displayed at the charging facility.",
    desc: "Third-party or franchisee logos are not permitted.",
  },
  {
    icon: AlertCircle,
    title: "Power availability is essential.",
    desc: "The franchisee must maintain 24×7 full-time three-phase power, with adequate EB sanctioned load and backup arrangements where feasible.",
  },
  {
    icon: CreditCard,
    title: "Payment methods & GST.",
    desc: "All RELUX transactions are GST billed. Payments are accepted through RTGS or bank transfer only; cash payments are not accepted. 100% advance payment is required before charger procurement and order dispatch.",
  },
  {
    icon: TrendingUp,
    title: "The expected ROI period is 3–5 years.",
    desc: "This will depend on traffic, location, electricity tariff, and charger utilization. You can estimate your returns using our ROI tool in the following section.",
  },
];

export default function FranchiseTerms() {
  return (
    <section
      className="relative w-full py-16 md:py-24 bg-white text-black font-poppins overflow-hidden"
      style={{ fontFamily: '"Poppins", "Poppins Fallback", var(--font-poppins), sans-serif' }}
    >

      <div className="max-w-7xl mx-auto pl-[5%] pr-[8%] md:pr-[10%] relative z-10">

        {/* Header */}
        <div className="w-full mb-14 space-y-4">
          <span className="text-[#00b14f] text-xs font-black uppercase tracking-[0.3em]">
            PARTNER WITH RELUX
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-black uppercase tracking-tight leading-tight">
            Franchise Terms &{" "}
            <span className="text-[#00b14f]">Guidelines</span>
          </h2>
          <p className="text-black/65 text-[16px] leading-relaxed font-normal">
            A Relux EV charging station franchise is perfect for landowners, property owners, business owners, and fleet operators who want to capitalize on India&apos;s booming EV charging market. Whether you have a small urban plot or a large commercial property, Relux has a franchise model that fits your needs.
          </p>
          <p className="text-black/65 text-[16px] leading-relaxed font-normal">
            Ideal locations include hotels, restaurants, shopping malls, office complexes, parking facilities, and open land along highways. We design customized business solutions for each property type and location, ensuring maximum profitability.
          </p>
          <p className="text-black/65 text-[16px] leading-relaxed font-normal">
            Before you get started, here are the key terms, requirements, and guidelines you should know about partnering with Relux.
          </p>
        </div>

        {/* Terms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
          {terms.map((term, idx) => {
            const Icon = term.icon;
            return (
              <div
                key={idx}
                className="group flex gap-4 items-start bg-black/[0.04] hover:bg-black/[0.07] border border-black/10 hover:border-[#00b14f]/40 rounded-2xl p-5 md:p-6 transition-all duration-300"
              >
                {/* Icon */}
                <div className="shrink-0 w-10 h-10 rounded-xl bg-[#00b14f]/15 border border-[#00b14f]/25 flex items-center justify-center mt-0.5 group-hover:bg-[#00b14f]/25 transition-colors duration-300">
                  <Icon className="w-5 h-5 text-[#00b14f]" />
                </div>

                {/* Text */}
                <div className="space-y-1">
                  <p className="text-black font-bold text-sm leading-snug">
                    {term.title}
                  </p>
                  <p className="text-black/65 text-[16px] font-normal leading-relaxed">
                    {term.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
