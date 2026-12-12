"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Zap,
  Shield,
  Phone,
  Mail,
  Download,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ShoppingCart,
  FileText,
  Layers,
  BatteryCharging,
  Settings2,
  Radio,
  Thermometer,
  Box,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";

import { detailedProducts, products, isAcProduct, CONTACT, CATALOGUE_PDF } from "../productData";
import ProductInquiryModal from "@/components/ProductInquiryModal";

const SECTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "Input Power": Zap,
  "Output Power": BatteryCharging,
  Protections: Shield,
  "User Interface": Settings2,
  Communication: Radio,
  Environment: Thermometer,
  Mechanical: Box,
};

// Station photos already on the site, used as the dark photo backdrops.
const HERO_BG = { dc: "/franchise/120 kW.webp", ac: "/media/hero_slides/hero_slide_1.jpg" };
const STORY_BG = { dc: "/location/location_img.webp", ac: "/about/relux_website_img.webp" };

export default function ProductDetailClient() {
  const params = useParams();
  const rawId = ((params?.id as string) || "").toLowerCase();
  const product = detailedProducts[rawId] ?? detailedProducts.simha240;
  const ac = isAcProduct(product);
  const kind = ac ? "ac" : "dc";

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);

  const index = products.findIndex((p) => p.id === product.id);
  const prev = products[(index - 1 + products.length) % products.length];
  const next = products[(index + 1) % products.length];
  const related = products.filter((p) => p.id !== product.id && p.kind === product.kind).slice(0, 3);

  const inputSummary = product.specs.find((s) => s.title === "Input Power")?.rows.map((r) => `${r.label}: ${r.value}`).join(". ");
  const [lead, ...rest] = product.description.split(". ");
  const body = rest.join(". ");

  const faqs = ac
    ? [
        {
          q: `Which vehicles can charge on the ${product.name}?`,
          a:
            product.id === "ac-3-portable" || /Type 2/.test(product.subtitle)
              ? "Any electric car or vehicle with a Type 2 AC inlet, which is the standard on cars sold in India. The vehicle's own on-board charger sets the actual charging speed."
              : "Any vehicle or portable charger that plugs into a 16 A AC socket: two-wheelers, three-wheelers and cars using their own portable charging cable.",
        },
        {
          q: "Can sessions be billed and monitored remotely?",
          a:
            product.id === "ac-3-portable"
              ? "The portable charger is a plug-and-play unit without CMS connectivity. For metered, billed charging choose a wall-mount or pedestal model with OCPP 1.6."
              : "Yes. The charger speaks OCPP 1.6 to the Relux CMS (or any OCPP 1.6 CMS), so every session is authenticated by RFID or the mobile app, metered and billed remotely.",
        },
        { q: "What electrical supply does it need?", a: inputSummary ?? "See the input power specification." },
        {
          q: "Where can it be installed?",
          a:
            product.id === "ac-3-portable"
              ? "Anywhere with a 16 A socket. It travels with the car, so there is nothing to install."
              : "Wall mount or on a stand-alone pedestal, indoors or outdoors (see the IP rating in the mechanical specification). Our team surveys the site and handles the electrical work.",
        },
        {
          q: "What is the warranty period?",
          a: "Relux Electric chargers come with a standard manufacturer warranty, with extended cover available through an annual maintenance contract (AMC). The quotation states the warranty for your order.",
        },
      ]
    : [
        {
          q: `What vehicles are compatible with the ${product.name}?`,
          a: `The ${product.name} uses CCS2 guns with a 200 – 1000 V DC output window, so it charges every CCS2 electric car, bus and commercial vehicle sold in India, including 800 V platforms.`,
        },
        {
          q: "Does it support OCPP and remote monitoring?",
          a: "Yes. Every Relux DC fast charger speaks OCPP 1.6 to a central management system (CMS) for authentication, real-time monitoring, remote diagnostics and billing.",
        },
        {
          q: "What electrical supply does it need?",
          a: product.specSheetPending
            ? "A three-phase 415 V supply with an MCCB incomer sized for the charger; the detailed specification sheet gives the cable and incomer ratings."
            : inputSummary ?? "See the input power specification.",
        },
        {
          q: "What is the warranty period?",
          a: "Relux Electric chargers come with a standard manufacturer warranty, with extended cover available through an annual maintenance contract (AMC). The quotation states the warranty for your order.",
        },
        {
          q: "Who installs and commissions it?",
          a: "Relux Electric: site survey, electrical layout, installation, testing and go-live, followed by service support. Our charging stations across India run on these same chargers.",
        },
      ];

  const whatsappHref = `https://wa.me/${CONTACT.phoneHref.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hello Relux Electric, I would like a quotation for the ${product.name} (${product.subtitle}).`,
  )}`;

  const outlineOnDark =
    "inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border-2 border-[#2ef08a] text-[#2ef08a] hover:bg-[#2ef08a] hover:text-[#0b1a12] font-bold text-xs uppercase tracking-[0.2em] transition-colors cursor-pointer";
  const outlineOnGreen =
    "inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border-2 border-[#0b1a12] text-[#0b1a12] hover:bg-[#0b1a12] hover:text-[#2ef08a] font-bold text-xs uppercase tracking-[0.2em] transition-colors cursor-pointer";

  return (
    <main className="min-h-screen bg-[#0d0a16] text-white font-sans selection:bg-[#2ef08a] selection:text-[#0b1a12] overflow-x-hidden">
      {/* ── HERO: night station photo, giant green name, product image overlapping the green band ── */}
      <section className="relative -mt-24 pt-24 min-h-[640px] lg:min-h-[760px] overflow-hidden">
        <img src={HERO_BG[kind]} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a1033]/80 via-[#17102b]/85 to-[#0d0a16]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(46,240,138,0.12),transparent_60%)]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.2em] text-white/60 flex items-center gap-2">
            <Link href="/" className="hover:text-[#2ef08a]">Home</Link>
            <span>/</span>
            <Link href="/business/products" className="hover:text-[#2ef08a]">Products</Link>
            <span>/</span>
            <span className="text-white">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 mt-10 lg:mt-16">
            <div className="lg:col-span-8 text-center lg:text-left">
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.3em] text-[#2ef08a]/90">
                {product.power} · {ac ? "AC charger" : "DC fast charger"} · Made in India
              </span>
              <h1 className="mt-4 text-[14vw] sm:text-7xl lg:text-8xl xl:text-[7.5rem] font-black uppercase leading-[0.9] tracking-tight text-[#2ef08a] drop-shadow-[0_8px_30px_rgba(46,240,138,0.25)]">
                {product.name}
              </h1>
              <p className="mt-5 text-lg sm:text-2xl text-white/90 font-medium max-w-2xl mx-auto lg:mx-0">{product.subtitle}</p>
              <img src="/assets/relux-electric-logo.png" alt="Relux Electric" className="w-9 h-9 rounded-lg mt-6 mx-auto lg:mx-0 opacity-90" />
              <div className="mt-8 flex flex-wrap justify-center lg:justify-start gap-3">
                <button onClick={() => setIsInquiryModalOpen(true)} className={outlineOnDark}>
                  <ShoppingCart className="w-4 h-4" />
                  Order / Enquiry
                </button>
                <a href={product.brochure} download className={outlineOnDark}>
                  <Download className="w-4 h-4" />
                  Brochure PDF
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              {product.heroCutout ? (
                <img
                  src={product.heroCutout}
                  alt={product.imageAlt || product.name}
                  className="relative z-20 h-[320px] sm:h-[420px] lg:h-[560px] w-auto max-w-full object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)] lg:translate-y-24"
                />
              ) : (
                <div className="relative z-20 h-[320px] sm:h-[420px] lg:h-[520px] w-[260px] sm:w-[320px] lg:w-[360px] rounded-[2rem] bg-white p-5 shadow-[0_30px_60px_rgba(0,0,0,0.6)] lg:translate-y-24">
                  <img src={product.images[0]} alt={product.imageAlt || product.name} className="w-full h-full object-contain" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── GREEN BAND: slanted, highlights left, story right ── */}
      <section className="relative bg-[#2ef08a] text-[#0b1a12] -mt-6 lg:-mt-10" style={{ clipPath: "polygon(0 4%, 100% 0, 100% 96%, 0 100%)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 lg:pt-32 pb-20 lg:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3">
            {product.highlights.map((h, i) => (
              <div key={`${h.label}-${h.sub}`} className="rounded-2xl bg-[#0b1a12]/[0.06] border border-[#0b1a12]/10 p-4">
                <div className="text-[10px] font-bold tracking-[0.25em] text-[#0b1a12]/50">{String(i + 1).padStart(2, "0")}</div>
                <div className="text-xl font-black leading-tight mt-1">{h.label}</div>
                <div className="text-xs font-semibold text-[#0b1a12]/70 mt-0.5">{h.sub}</div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-6">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black leading-tight">{lead}.</h2>
            <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#0b1a12]/80">{body}</p>
            <ul className="mt-6 space-y-2">
              {product.features.slice(0, 3).map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm font-medium">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => setIsInquiryModalOpen(true)} className={outlineOnGreen}>
                <ShoppingCart className="w-4 h-4" />
                Order / Enquiry
              </button>
              <a href="#specifications" className={outlineOnGreen}>
                Specifications
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── STORY: dusk station photo, features, prev / next product ── */}
      <section className="relative -mt-8 pt-24 pb-20 overflow-hidden">
        <img src={STORY_BG[kind]} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d0a16] via-[#0d0a16]/85 to-[#0d0a16]/60" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-4">
              <span className="h-px w-16 bg-[#19c6c0]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.35em] text-white/80">Key features</span>
            </div>
            <h2 className="mt-6 text-4xl sm:text-5xl font-black uppercase tracking-tight">
              {product.family} <span className="text-[#2ef08a]">{product.power}</span>
            </h2>
            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {product.features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm text-white/85">
                  <CheckCircle2 className="w-5 h-5 text-[#2ef08a] shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end gap-6">
            {product.images[1] && (
              <img src={product.images[1]} alt={`${product.imageAlt} – alternate view`} className="h-72 object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)]" />
            )}
            <div className="flex items-center gap-4">
              <Link
                href={`/business/products/${prev.id}`}
                aria-label={`Previous product: ${prev.name}`}
                title={prev.name}
                className="w-14 h-14 rounded-full border-2 border-[#19c6c0] text-[#19c6c0] hover:bg-[#19c6c0] hover:text-[#0d0a16] flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </Link>
              <Link
                href={`/business/products/${next.id}`}
                aria-label={`Next product: ${next.name}`}
                title={next.name}
                className="w-14 h-14 rounded-full border-2 border-[#19c6c0] text-[#19c6c0] hover:bg-[#19c6c0] hover:text-[#0d0a16] flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </Link>
            </div>
            <p className="text-xs text-white/60">
              <Link href={`/business/products/${prev.id}`} className="hover:text-[#2ef08a]">{prev.name}</Link>
              <span className="mx-2">·</span>
              <Link href={`/business/products/${next.id}`} className="hover:text-[#2ef08a]">{next.name}</Link>
            </p>
          </div>
        </div>
      </section>

      {/* ── SPECIFICATIONS ── */}
      <section id="specifications" className="bg-[#0d0a16] scroll-mt-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-4">
                <span className="h-px w-16 bg-[#19c6c0]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.35em] text-white/80">Technical specification</span>
              </div>
              <h2 className="mt-4 text-3xl sm:text-4xl font-black uppercase tracking-tight">
                Every <span className="text-[#2ef08a]">number</span> from the spec sheet
              </h2>
            </div>
            <a href={product.brochure} download className={outlineOnDark}>
              <FileText className="w-4 h-4" />
              Spec sheet PDF
            </a>
          </div>

          {product.specSheetPending && (
            <div className="mt-6 rounded-2xl border border-[#2ef08a]/30 bg-[#2ef08a]/10 p-4 text-sm text-white/85">
              Summary specification. The detailed specification sheet for the {product.name} is shared on request: use Order / Enquiry or download the brochure.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-10">
            {product.specs.map((section) => {
              const Icon = SECTION_ICONS[section.title] ?? Layers;
              return (
                <div key={section.title} className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
                  <h3 className="flex items-center gap-2 px-5 py-3.5 bg-[#2ef08a] text-[#0b1a12] text-xs font-black uppercase tracking-[0.2em]">
                    <Icon className="w-4 h-4" />
                    {section.title}
                  </h3>
                  <table className="w-full text-sm">
                    <tbody>
                      {section.rows.map((row, i) => (
                        <tr key={row.label} className={i % 2 ? "bg-transparent" : "bg-white/[0.03]"}>
                          <th scope="row" className="text-left font-semibold text-white/60 px-5 py-2.5 w-[42%] align-top">{row.label}</th>
                          <td className="text-white font-medium px-5 py-2.5 align-top">{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="bg-[#120e1f] border-t border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-black uppercase tracking-tight">
            Questions, <span className="text-[#2ef08a]">answered</span>
          </h2>
          <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
            {faqs.map((faq, idx) => (
              <div key={faq.q}>
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  aria-expanded={openFaq === idx}
                  className="w-full py-4 text-left font-semibold text-white flex items-center justify-between gap-4 cursor-pointer hover:text-[#2ef08a]"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-[#2ef08a] shrink-0 transition-transform ${openFaq === idx ? "rotate-180" : ""}`} />
                </button>
                {openFaq === idx && <p className="pb-5 text-sm text-white/70 leading-relaxed">{faq.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ORDER BAND ── */}
      <section className="relative bg-[#2ef08a] text-[#0b1a12]" style={{ clipPath: "polygon(0 0, 100% 6%, 100% 100%, 0 94%)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div>
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight leading-tight">
              Order the {product.name}
              <br />
              or ask for a quotation
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#0b1a12]/80 max-w-xl">
              Tell us the quantity and the site. We reply with price, delivery and installation scope within one working day.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:underline">
                <FaWhatsapp className="w-4 h-4" /> WhatsApp
              </a>
              <a href={CONTACT.phoneHref} className="inline-flex items-center gap-1.5 hover:underline">
                <Phone className="w-4 h-4" /> {CONTACT.phone}
              </a>
              <a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-1.5 hover:underline">
                <Mail className="w-4 h-4" /> {CONTACT.email}
              </a>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => setIsInquiryModalOpen(true)} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#0b1a12] text-[#2ef08a] hover:bg-black font-bold text-xs uppercase tracking-[0.2em] transition-colors cursor-pointer">
              <ShoppingCart className="w-4 h-4" />
              Order / Enquiry
            </button>
            <a href={product.brochure} download className={outlineOnGreen}>
              <Download className="w-4 h-4" />
              Brochure
            </a>
            <a href={CATALOGUE_PDF} download className={outlineOnGreen}>
              <FileText className="w-4 h-4" />
              Full catalogue
            </a>
          </div>
        </div>
      </section>

      {/* ── RELATED + INSTALLATION on the light base, like the reference's bottom ── */}
      <section className="bg-[#eef1f4] text-gray-900 -mt-6 pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {related.length > 0 && (
            <>
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-black uppercase tracking-tight">Other {ac ? "AC" : "DC fast"} chargers</h2>
                <Link href="/business/products" className="text-sm font-bold text-[#0f7a3d] hover:underline">All products</Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
                {related.map((p) => (
                  <Link key={p.id} href={`/business/products/${p.id}`} className="bg-white rounded-2xl p-4 flex gap-4 items-center border border-transparent hover:border-[#00b14f]/60 hover:shadow-lg transition-all">
                    <div className="w-24 h-28 shrink-0 bg-[#f6f7f8] rounded-xl p-2 flex items-center justify-center overflow-hidden">
                      <img src={p.images[0]} alt={p.imageAlt} className="w-full h-full object-contain" loading="lazy" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-[#0f7a3d] uppercase tracking-wider">{p.power}</div>
                      <div className="text-lg font-black leading-tight">{p.name}</div>
                      <div className="text-sm text-gray-600 line-clamp-2 mt-1">{p.subtitle}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}

          <div className="mt-16 text-center">
            <span className="text-[11px] font-bold tracking-[0.3em] text-[#0f7a3d] uppercase">Turnkey deployment</span>
            <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight mt-2">Installation process</h2>
          </div>
          <ol className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-8">
            {["Consultation", "Site Survey", "Electrical Planning", "Installation", "Testing", "Go Live"].map((title, i) => (
              <li key={title} className="bg-white rounded-2xl p-5 text-center">
                <div className="w-10 h-10 rounded-full bg-[#2ef08a]/30 text-[#0f7a3d] font-black text-sm flex items-center justify-center mx-auto">{String(i + 1).padStart(2, "0")}</div>
                <div className="text-sm font-bold mt-3">{title}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ProductInquiryModal
        isOpen={isInquiryModalOpen}
        onClose={() => setIsInquiryModalOpen(false)}
        productName={product.name}
        powerTagline={product.subtitle}
        productImage={product.images[0]}
      />
    </main>
  );
}
