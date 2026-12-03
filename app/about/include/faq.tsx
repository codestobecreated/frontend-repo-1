"use client";

import React, { useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import { ABOUT_FAQS as FAQs } from "./faqData";

export default function AboutFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      className="relative w-full py-16 md:py-24 bg-black border-t border-white/5 font-poppins"
      style={{ fontFamily: '"Poppins", "Poppins Fallback", var(--font-poppins), sans-serif' }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-12 md:mb-16 text-center">
          <h2 id="about-faq" className="text-3xl md:text-5xl font-black text-white tracking-tight uppercase">
            Frequently Asked <span className="text-[#00b14f]">Questions</span>
          </h2>
        </div>

        <div className="max-w-4xl mx-auto space-y-4">
          {FAQs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`rounded-2xl border overflow-hidden transition-colors ${
                  isOpen ? "bg-zinc-900/90 border-[#00b14f]/40" : "bg-zinc-950/60 border-white/10 hover:border-white/20"
                }`}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full flex items-center justify-between p-6 text-left cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="text-base md:text-lg font-bold text-white pr-4">{faq.q}</span>
                  <FiChevronDown
                    className={`w-6 h-6 text-[#00b14f] shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 border-t border-white/10">
                    <p className="text-base md:text-[17px] text-zinc-300 leading-relaxed pt-4">{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
