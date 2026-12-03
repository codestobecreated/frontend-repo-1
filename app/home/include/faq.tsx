"use client";

import React, { useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import { HOME_FAQS as FAQs } from "./faqData";

export default function HomeFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="relative w-full py-16 md:py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="mb-12 md:mb-16 text-center">
          <h2 id="faq-section" className="text-4xl md:text-5xl lg:text-6xl font-bold text-black tracking-tight leading-tight mb-4">
            Frequently Asked <span className="text-[#00b14f]">Questions</span>
          </h2>
        </div>

        {/* FAQ Items */}
        <div className="max-w-4xl mx-auto space-y-4">
          {FAQs.map((faq, index) => (
            <div
              key={index}
              className="border border-gray-200 rounded-lg overflow-hidden hover:border-[#00b14f]/50 transition-colors"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full flex items-center justify-between p-6 md:p-7 bg-white hover:bg-gray-50/50 transition-colors text-left"
              >
                <span className="text-lg md:text-xl font-bold text-black pr-4">
                  {faq.q}
                </span>
                <FiChevronDown
                  className={`w-6 h-6 text-[#00b14f] shrink-0 transition-transform duration-300 ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openIndex === index && (
                <div className="px-6 md:px-7 pb-6 md:pb-7 bg-gray-50/50 border-t border-gray-200">
                  <p className="text-base md:text-lg text-gray-700 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
