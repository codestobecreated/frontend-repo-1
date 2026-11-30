import React from "react";
import Link from "next/link";

export default function FranchiseCtaSection() {
  return (
    <section
      className="w-full py-16 md:py-20 bg-[#00b14f] font-poppins"
      style={{ fontFamily: '"Poppins", "Poppins Fallback", var(--font-poppins), sans-serif' }}
    >
      <div className="max-w-6xl mx-auto px-6 flex flex-col items-center text-center gap-6">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-black uppercase tracking-tight leading-tight max-w-3xl">
          Ready to Become a Relux Franchise Partner?
        </h2>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 px-8 py-4 bg-black text-white font-extrabold text-sm uppercase tracking-widest rounded-full hover:bg-zinc-900 transition-all duration-300 hover:-translate-y-0.5"
        >
          Start Your EV Charging Business Today.
          <span>→</span>
        </Link>
      </div>
    </section>
  );
}
