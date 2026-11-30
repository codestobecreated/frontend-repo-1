import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiZap } from "react-icons/fi";

// Facts below are the ones published on the Zero Investment and Franchise pages.
const opportunities = [
  {
    tag: "FEATURED BUSINESS",
    title: "Host a Charging Station",
    description: "Expand with Relux Electric without the financial burden. A fully supported, zero-investment EV franchise model designed to help entrepreneurs step into the green mobility ecosystem effortlessly.",
    image: "/images/3.webp",
    alt: "Relux Electric DC fast charging station in Erode, Tamil Nadu",
    link: "/business/zero-investment",
    specs: [
      { name: "Zero investment", desc: "Relux sets up the charger on your land" },
      { name: "Revenue sharing model", desc: "Earn from every charging session" },
      { name: "Full technical support", desc: "24/7 monitoring by Relux" },
    ],
    note: "Your land · Our charger",
  },
  {
    tag: "INVESTOR OPPORTUNITY",
    title: "Own a Charging Station",
    description: "Partner with India's fastest-growing EV network. Become a franchise owner and drive high-return sustainable growth with Relux's end-to-end support system and cutting-edge technology.",
    image: "/images/own-charging.webp",
    alt: "Relux Super Hub EV charging station with multiple DC fast chargers (concept design)",
    // This photo is bright edge to edge; the Erode photo already has a dark left side baked in
    leftFade: true,
    link: "/business/franchise",
    specs: [
      { name: "STD 60 kW", desc: "₹10 lakh · 400 sq ft" },
      { name: "STD 120 kW", desc: "₹20 lakh · 500 sq ft" },
      { name: "Super Hub 240 kW", desc: "₹1 crore · 3,000 sq ft" },
    ],
    note: "Expected ROI 3–5 years",
  },
];

/**
 * Expanding cards: on desktop the hovered card grows while the other shrinks, its title fades out and the
 * detail panel (description, facts, CTA) fades in. With nothing hovered both cards are equal and show only their titles.
 * Touch screens and small widths get both cards stacked with the detail always visible.
 */
export default function HomeBusiness() {
  return (
    <section className="relative w-full py-12 md:py-20 bg-white overflow-hidden">
      <style>{`
        .rbx-grid { display: flex; flex-direction: column; gap: 20px; }
        .rbx-card { position: relative; overflow: hidden; border-radius: 24px; background: linear-gradient(135deg, #0b2a18, #050505); }
        .rbx-resting { display: none; }
        /* Phones/touch: the card grows with its content */
        .rbx-detail { position: relative; opacity: 1; padding: 24px; min-height: 440px; }
        .rbx-shade { opacity: 1; }
        .rbx-img { transition: transform 1.2s cubic-bezier(.33,1,.68,1); }
        .rbx-btn { position: relative; overflow: hidden; isolation: isolate; }
        .rbx-btn-chip { position: absolute; z-index: -1; top: 0; bottom: 0; right: 8px; margin: auto; width: 36px; height: 30px; border-radius: 999px; background: #007a36; opacity: 0;
          transition: width .3s ease-in-out, height .5s, right .3s, opacity .6s; }
        .rbx-btn-label { transition: transform .45s; }
        .rbx-btn-arrow { position: absolute; right: 18px; top: 0; bottom: 0; margin: auto; height: 16px; opacity: 0; transform: translateX(-6px); transition: opacity .3s, transform .45s; }
        .rbx-btn:hover .rbx-btn-chip, .rbx-btn:focus-visible .rbx-btn-chip { opacity: 1; width: calc(100% + 24px); height: calc(100% + 24px); right: -12px; }
        .rbx-btn:hover .rbx-btn-label, .rbx-btn:focus-visible .rbx-btn-label { transform: translateX(-14px); }
        .rbx-btn:hover .rbx-btn-arrow, .rbx-btn:focus-visible .rbx-btn-arrow { opacity: 1; transform: translateX(0); }

        @media (hover: hover) and (min-width: 1024px) {
          .rbx-grid { flex-direction: row; gap: 24px; }
          .rbx-card { flex: 1 1 0; min-width: 0; height: 420px; transition: flex-grow .55s cubic-bezier(.33,1,.68,1); }
          .rbx-resting { display: block; opacity: 1; transition: opacity .35s; }
          .rbx-detail { position: absolute; inset: 28px; padding: 0; min-height: 0; opacity: 0; pointer-events: none; transition: opacity .35s; }
          .rbx-shade { opacity: 0; transition: opacity .4s; }

          /* Hovered / focused card opens, the other narrows */
          .rbx-grid:hover .rbx-card { flex-grow: 1; }
          .rbx-grid .rbx-card:hover, .rbx-grid .rbx-card:focus-within { flex-grow: 1.7; }
          .rbx-card:hover .rbx-resting, .rbx-card:focus-within .rbx-resting { opacity: 0; }
          .rbx-card:hover .rbx-detail, .rbx-card:focus-within .rbx-detail { opacity: 1; pointer-events: auto; transition-delay: .12s; }
          .rbx-card:hover .rbx-img { transform: scale(1.05); }
          .rbx-card:hover .rbx-shade, .rbx-card:focus-within .rbx-shade { opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .rbx-card, .rbx-resting, .rbx-detail, .rbx-img, .rbx-btn-chip, .rbx-btn-label, .rbx-btn-arrow { transition: none !important; }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-6">
        {/* Section Heading */}
        <div className="mb-10 md:mb-12 text-center">
          <h2 id="business-opportunities" className="text-4xl md:text-5xl lg:text-6xl font-bold text-black tracking-tight leading-tight">
            Business <span className="text-[#00b14f]">Opportunities</span>
          </h2>
          <p className="mt-3 text-zinc-500 text-sm md:text-base">
            Host or own a charging station with Relux Electric at promising locations along highways, in cities, and prime commercial spaces.
          </p>
        </div>

        <div className="rbx-grid">
          {opportunities.map((opp) => (
            <article key={opp.link} className="rbx-card group">
              <Image
                src={opp.image}
                alt={opp.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 800px"
                loading="eager"
                className="rbx-img object-cover"
              />
              {/* Scrim: dark at the top for the title, dark at the bottom for the facts */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0)_45%,rgba(0,0,0,0.85)_100%)]" />
              {opp.leftFade && (
                <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.9)_0%,rgba(0,0,0,0.55)_30%,rgba(0,0,0,0)_65%)]" />
              )}
              {/* Reading overlay for the open card: darkest behind the text on the left */}
              <div className="rbx-shade absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.88)_0%,rgba(0,0,0,0.7)_50%,rgba(0,0,0,0.35)_100%)]" />

              {/* Resting state: tag + title only */}
              <div className="rbx-resting absolute inset-x-8 bottom-8 z-10">
                <span className="block text-[11px] font-extrabold tracking-[0.2em] text-[#00e676] uppercase mb-2">{opp.tag}</span>
                <h3 className="text-3xl font-bold text-white leading-tight">{opp.title}</h3>
                <Link
                  href={opp.link}
                  tabIndex={-1}
                  className="mt-4 inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#00b14f] text-white text-sm font-bold hover:bg-[#009b45] transition-colors"
                >
                  {opp.link.includes('franchise') ? 'Start Franchise' : 'Start Hosting'} <FiArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              {/* Detail state */}
              <div className="rbx-detail z-10 flex flex-col justify-between gap-4">
                <div>
                  <span className="block text-[11px] font-extrabold tracking-[0.2em] text-[#00e676] uppercase mb-2">{opp.tag}</span>
                  <h3 className="text-2xl md:text-3xl font-bold text-white leading-tight">{opp.title}</h3>
                  {/* Description hidden on the card for now (kept in code, uncomment to show again)
                  <p className="mt-2 text-white/90 text-sm leading-relaxed max-w-lg line-clamp-3 [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">{opp.description}</p>
                  */}
                </div>

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
                  <ul className="grid gap-2 w-full md:max-w-sm">
                    {opp.specs.map((s) => (
                      <li key={s.name} className="flex items-center gap-3 min-h-11 rounded-lg bg-[#00b14f]/20 backdrop-blur-sm border border-[#00b14f]/30 pl-4 pr-3 py-1.5">
                        <FiZap className="w-4.5 h-4.5 shrink-0 text-[#00e676]" aria-hidden="true" />
                        <span className="min-w-0">
                          <span className="block text-sm font-bold text-white leading-tight">{s.name}</span>
                          <span className="block text-[11px] text-white/75 leading-snug">{s.desc}</span>
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-col items-start md:items-end gap-2.5 shrink-0">
                    <span className="text-[12px] font-semibold text-white/85">{opp.note}</span>
                    <Link
                      href={opp.link}
                      className="rbx-btn inline-flex items-center justify-center h-12 w-44 rounded-lg bg-[#00b14f] text-white text-sm font-bold"
                    >
                      <span className="rbx-btn-chip" aria-hidden="true" />
                      <span className="rbx-btn-label">{opp.link.includes('franchise') ? 'Start Franchise' : 'Start Hosting'}</span>
                      <FiArrowRight className="rbx-btn-arrow w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
