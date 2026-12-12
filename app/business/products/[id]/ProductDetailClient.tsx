"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Zap,
  Shield,
  Wifi,
  Check,
  Phone,
  Mail,
  Award,
  Download,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ShoppingCart,
  FileText,
  Layers,
  BatteryCharging,
  Settings2,
  Radio,
  Thermometer,
  Box,
  ArrowLeft,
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

export default function ProductDetailClient() {
  const params = useParams();
  const rawId = ((params?.id as string) || "").toLowerCase();
  const product = detailedProducts[rawId] ?? detailedProducts.simha240;
  const ac = isAcProduct(product);

  const [selectedImgIndex, setSelectedImgIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<"description" | "specifications" | "faq">("description");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);

  const related = products.filter((p) => p.id !== product.id && p.kind === product.kind).slice(0, 3);

  const faqs = ac
    ? [
        {
          q: `Which vehicles can charge on the ${product.name}?`,
          a: product.id === "ac-3-portable" || /Type 2/.test(product.subtitle)
            ? "Any electric car or vehicle with a Type 2 AC inlet, which is the standard on cars sold in India. The vehicle's own on-board charger sets the actual charging speed."
            : "Any vehicle or portable charger that plugs into a 16 A AC socket: two-wheelers, three-wheelers and cars using their own portable charging cable.",
        },
        {
          q: "Can sessions be billed and monitored remotely?",
          a: product.id === "ac-3-portable"
            ? "The portable charger is a plug-and-play unit without CMS connectivity. For metered, billed charging choose a wall-mount or pedestal model with OCPP 1.6."
            : "Yes. The charger speaks OCPP 1.6 to the Relux CMS (or any OCPP 1.6 CMS), so every session is authenticated by RFID or the mobile app, metered and billed remotely.",
        },
        {
          q: "What electrical supply does it need?",
          a: product.specs.find((s) => s.title === "Input Power")?.rows.map((r) => `${r.label}: ${r.value}`).join(". ") ?? "See the input power specification.",
        },
        {
          q: "Where can it be installed?",
          a: product.id === "ac-3-portable"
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
            : product.specs.find((s) => s.title === "Input Power")?.rows.map((r) => `${r.label}: ${r.value}`).join(". ") ?? "See the input power specification.",
        },
        {
          q: "What is the warranty period?",
          a: "Relux Electric chargers come with a standard manufacturer warranty, with extended cover available through an annual maintenance contract (AMC). The quotation states the warranty for your order.",
        },
        {
          q: "Who installs and commissions it?",
          a: "Relux Electric: site survey, electrical layout, installation, testing and go-live, followed by service support. Our charging stations across India run on these same chargers.",
        },
        {
          q: "How is the charging cable specified?",
          a: "5 m cables as standard on each gun (see the mechanical specification).",
        },
      ];

  const badges = ac
    ? [
        { icon: Zap, text: `${product.power} AC charging` },
        { icon: Award, text: "Make in India" },
        { icon: Shield, text: product.specs.find((s) => s.title === "Mechanical")?.rows.find((r) => r.label === "IP Protection")?.value ?? "Protected enclosure" },
        { icon: Wifi, text: product.id === "ac-3-portable" ? "Plug and play" : "OCPP 1.6 ready" },
      ]
    : [
        { icon: Zap, text: `${product.power} DC fast charging` },
        { icon: Award, text: "Make in India" },
        { icon: Shield, text: "IP54 cabinet" },
        { icon: Wifi, text: "OCPP 1.6 ready" },
      ];

  const whatsappHref = `https://wa.me/${CONTACT.phoneHref.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello Relux Electric, I would like a quotation for the ${product.name} (${product.subtitle}).`)}`;

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white selection:bg-[#4ade80] selection:text-black font-sans">
      {/* ── TOP HERO PRODUCT GRID (Image Gallery + Details + Sticky Quote Card) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <Link href="/business/products" className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-[#4ade80] transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          <span>All products</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* LEFT: Image Gallery (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="relative w-full h-[380px] sm:h-[450px] bg-white border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex items-center justify-center p-6 group">
              <img
                src={product.images[selectedImgIndex] || product.images[0]}
                alt={product.imageAlt || product.name}
                className="w-full h-full object-contain transition-all duration-300 group-hover:scale-105"
              />
              {product.isBestSeller && (
                <div className="absolute top-4 left-4 z-10 bg-[#4ade80] text-black text-[10px] font-black tracking-widest px-3 py-1 rounded-full uppercase shadow-lg">
                  BEST SELLER
                </div>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImgIndex(idx)}
                    aria-label={`Show image ${idx + 1}`}
                    className={`relative w-20 h-20 rounded-2xl bg-white border transition-all overflow-hidden shrink-0 cursor-pointer ${
                      selectedImgIndex === idx ? "border-[#4ade80] shadow-lg shadow-[#4ade80]/20 scale-95" : "border-white/10 opacity-60 hover:opacity-100 hover:border-white/30"
                    }`}
                  >
                    <img src={img} alt={`${product.imageAlt || product.name} – image ${idx + 1}`} className="w-full h-full object-contain p-2" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* CENTER: Main Info & Highlights (4 Cols) */}
          <div className="lg:col-span-4 flex flex-col justify-between space-y-5">
            <div>
              <span className="text-[10px] font-black text-[#4ade80] uppercase tracking-widest bg-[#4ade80]/10 border border-[#4ade80]/30 px-3 py-1 rounded-full inline-block mb-3">
                {product.power} {ac ? "AC CHARGER" : "DC FAST CHARGER"}
              </span>

              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight uppercase leading-none">{product.name}</h1>
              <p className="text-sm font-bold text-[#4ade80] mt-1">{product.subtitle}</p>

              <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed mt-4">{product.description}</p>

              <div className="grid grid-cols-2 gap-2.5 mt-6">
                {badges.map(({ icon: Icon, text }) => (
                  <div key={text} className="bg-[#121212] border border-white/10 rounded-xl p-3 flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-[#4ade80] shrink-0" />
                    <span className="text-xs font-bold text-white">{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Sticky Order / Enquiry Box (3 Cols) */}
          <div className="lg:col-span-3">
            <div className="bg-[#0c0c0c] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5 sticky top-24">
              <div>
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Price</span>
                <div className="text-2xl font-black text-white tracking-tight mt-0.5">On request</div>
                <p className="text-[11px] text-zinc-500 mt-1">Quotation within one working day, with installation scope.</p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => setIsInquiryModalOpen(true)}
                  className="w-full py-3 px-4 rounded-xl bg-[#4ade80] hover:bg-[#22c55e] text-black font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#4ade80]/25 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Order / Enquiry</span>
                </button>

                <a
                  href={product.brochure}
                  download
                  className="w-full py-3 px-4 rounded-xl bg-[#1a1a1a] hover:bg-[#252525] border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <Download className="w-4 h-4 text-[#4ade80]" />
                  <span>Download Brochure (PDF)</span>
                </a>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 rounded-xl bg-[#1a1a1a] hover:bg-[#252525] border border-white/15 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all"
                  >
                    <FaWhatsapp className="w-4 h-4 text-[#4ade80]" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={CONTACT.phoneHref}
                    className="py-2.5 px-3 rounded-xl bg-[#1a1a1a] hover:bg-[#252525] border border-white/15 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Phone className="w-4 h-4 text-[#4ade80]" />
                    <span>Call</span>
                  </a>
                </div>
              </div>

              <ul className="space-y-2 text-xs text-zinc-300 border-t border-white/10 pt-4">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#4ade80]" />
                  <span>Free consultation and site survey</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#4ade80]" />
                  <span>Installation and commissioning</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#4ade80]" />
                  <span>Manufacturer warranty, AMC available</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── SPEC HIGHLIGHTS CHIPS BAR ── */}
      <section className="border-y border-white/10 bg-[#080808] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {product.highlights.map((item) => (
              <div key={`${item.label}-${item.sub}`} className="bg-[#0e0e0e] border border-white/10 rounded-2xl p-3 text-center flex flex-col justify-center">
                <div className="text-sm font-black text-[#4ade80]">{item.label}</div>
                <div className="text-[10px] text-zinc-400 font-semibold">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DETAIL TABS SECTION (Description, Specifications, FAQ) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center gap-2 border-b border-white/10 pb-4 overflow-x-auto custom-scrollbar mb-8">
          {(
            [
              ["description", "Description"],
              ["specifications", "Specifications"],
              ["faq", "FAQ"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === key ? "bg-[#4ade80] text-black shadow-lg shadow-[#4ade80]/25" : "bg-[#121212] border border-white/10 text-zinc-300 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
          <a
            href={product.brochure}
            download
            className="ml-auto shrink-0 px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wider bg-[#121212] border border-[#4ade80]/40 text-[#4ade80] hover:bg-[#4ade80]/10 transition-all flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            <span>Brochure PDF</span>
          </a>
        </div>

        {/* TAB 1: DESCRIPTION */}
        {activeTab === "description" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="bg-[#0c0c0c] border border-white/10 rounded-3xl p-6 md:p-8 space-y-4">
              <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
                {product.name}: {product.subtitle}
              </h2>
              <p className="text-zinc-300 text-xs md:text-sm leading-relaxed">{product.description}</p>

              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs md:text-sm text-zinc-300 pt-2">
                {product.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* TAB 2: SPECIFICATIONS, every section of the spec sheet */}
        {activeTab === "specifications" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {product.specSheetPending && (
              <div className="bg-[#4ade80]/10 border border-[#4ade80]/30 rounded-2xl p-4 text-xs text-zinc-200">
                Summary specification. The detailed specification sheet for the {product.name} is shared on request: use Order / Enquiry or download the brochure.
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {product.specs.map((section) => {
                const Icon = SECTION_ICONS[section.title] ?? Layers;
                return (
                  <div key={section.title} className="bg-[#0c0c0c] border border-white/10 rounded-3xl p-6 space-y-4">
                    <h3 className="text-sm font-black text-[#4ade80] uppercase tracking-wider flex items-center gap-2 border-b border-white/10 pb-3">
                      <Icon className="w-4 h-4" />
                      <span>{section.title}</span>
                    </h3>
                    <dl className="divide-y divide-white/5 text-xs">
                      {section.rows.map((row) => (
                        <div key={row.label} className="py-2 flex items-start justify-between gap-4">
                          <dt className="text-zinc-400 shrink-0">{row.label}</dt>
                          <dd className="font-bold text-white text-right">{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: FAQ */}
        {activeTab === "faq" && (
          <div className="max-w-4xl mx-auto space-y-4 animate-in fade-in duration-200">
            {faqs.map((faq, idx) => (
              <div key={faq.q} className="bg-[#0c0c0c] border border-white/10 rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-5 text-left font-extrabold text-sm text-white flex items-center justify-between hover:bg-[#121212] transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {openFaq === idx ? <ChevronUp className="w-4 h-4 text-[#4ade80]" /> : <ChevronDown className="w-4 h-4 text-zinc-400" />}
                </button>
                {openFaq === idx && <div className="p-5 pt-0 text-xs md:text-sm text-zinc-300 leading-relaxed border-t border-white/5">{faq.a}</div>}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── ORDER / ENQUIRY STRIP ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-[#0d0d0d] border border-[#4ade80]/30 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-lg md:text-xl font-black text-white">Order the {product.name} or ask for a quotation</h3>
            <p className="text-xs text-zinc-400 mt-1">
              Tell us the quantity and the site. We reply with price, delivery and installation scope. Or write to{" "}
              <a href={`mailto:${CONTACT.email}`} className="text-[#4ade80] hover:underline">
                {CONTACT.email}
              </a>
              .
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => setIsInquiryModalOpen(true)}
              className="flex-1 md:flex-none px-6 py-3 rounded-xl bg-[#4ade80] hover:bg-[#22c55e] text-black font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#4ade80]/20 cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              <span>Order / Enquiry</span>
            </button>
            <a
              href={product.brochure}
              download
              className="flex-1 md:flex-none px-5 py-3 rounded-xl bg-[#1a1a1a] hover:bg-[#252525] border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all"
            >
              <Download className="w-4 h-4 text-[#4ade80]" />
              <span>Brochure</span>
            </a>
            <a
              href={CATALOGUE_PDF}
              download
              className="flex-1 md:flex-none px-5 py-3 rounded-xl bg-[#1a1a1a] hover:bg-[#252525] border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all"
            >
              <FileText className="w-4 h-4 text-[#4ade80]" />
              <span>Full catalogue</span>
            </a>
          </div>
        </div>
      </section>

      {/* ── RELATED PRODUCTS ── */}
      {related.length > 0 && (
        <section className="border-t border-white/10 bg-[#080808] py-12 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-xl md:text-2xl font-black text-white tracking-tight mb-6">
              Other {ac ? "AC" : "DC fast"} chargers
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((p) => (
                <Link
                  key={p.id}
                  href={`/business/products/${p.id}`}
                  className="bg-[#111111] border border-white/10 hover:border-[#4ade80]/50 rounded-2xl p-5 flex gap-4 items-center transition-all"
                >
                  <div className="w-20 h-24 shrink-0 bg-white rounded-xl p-2 flex items-center justify-center overflow-hidden">
                    <img src={p.images[0]} alt={p.imageAlt} className="w-full h-full object-contain" loading="lazy" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-black text-[#4ade80] uppercase tracking-wider">{p.power}</div>
                    <div className="text-base font-black text-white leading-tight">{p.name}</div>
                    <div className="text-xs text-zinc-400 line-clamp-2 mt-1">{p.subtitle}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── INSTALLATION PROCESS 6-STEP STEPPER ── */}
      <section className="border-t border-white/10 bg-[#080808] py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-[#4ade80] text-xs font-black uppercase tracking-[0.3em]">Turnkey Deployment</span>
            <h2 className="text-2xl md:text-4xl font-black text-white tracking-tight uppercase mt-1">
              Installation <span className="text-[#4ade80]">Process</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { num: "01", title: "Consultation" },
              { num: "02", title: "Site Survey" },
              { num: "03", title: "Electrical Planning" },
              { num: "04", title: "Installation" },
              { num: "05", title: "Testing" },
              { num: "06", title: "Go Live" },
            ].map((step) => (
              <div key={step.num} className="bg-[#0c0c0c] border border-white/10 rounded-2xl p-5 text-center space-y-2 hover:border-[#4ade80]/50 transition-all">
                <div className="w-10 h-10 rounded-full bg-[#4ade80]/15 text-[#4ade80] font-black text-xs flex items-center justify-center mx-auto">{step.num}</div>
                <h4 className="text-xs font-black text-white uppercase">{step.title}</h4>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRODUCT ORDER / ENQUIRY MODAL ── */}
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
