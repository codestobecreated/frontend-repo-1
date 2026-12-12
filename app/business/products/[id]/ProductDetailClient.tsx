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
  CheckCircle2,
  ShoppingCart,
  FileText,
  Layers,
  BatteryCharging,
  Settings2,
  Radio,
  Thermometer,
  Box,
  ArrowRight,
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
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);

  const related = products.filter((p) => p.id !== product.id && p.kind === product.kind).slice(0, 3);
  const inputSummary = product.specs.find((s) => s.title === "Input Power")?.rows.map((r) => `${r.label}: ${r.value}`).join(". ");
  const ipRating = product.specs.find((s) => s.title === "Mechanical")?.rows.find((r) => r.label === "IP Protection")?.value;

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

  const badges = ac
    ? [
        { icon: Zap, text: `${product.power} AC charging` },
        { icon: Award, text: "Make in India" },
        { icon: Shield, text: ipRating ? `${ipRating} enclosure` : "Protected enclosure" },
        { icon: Wifi, text: product.id === "ac-3-portable" ? "Plug and play" : "OCPP 1.6 ready" },
      ]
    : [
        { icon: Zap, text: `${product.power} DC fast charging` },
        { icon: Award, text: "Make in India" },
        { icon: Shield, text: "IP54 cabinet" },
        { icon: Wifi, text: "OCPP 1.6 ready" },
      ];

  const whatsappHref = `https://wa.me/${CONTACT.phoneHref.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hello Relux Electric, I would like a quotation for the ${product.name} (${product.subtitle}).`,
  )}`;

  const ctaPrimary =
    "py-3 px-5 rounded-xl bg-[#00b14f] hover:bg-[#0f7a3d] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-md shadow-[#00b14f]/20 cursor-pointer";
  const ctaSecondary =
    "py-3 px-5 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 text-gray-800 font-bold text-sm flex items-center justify-center gap-2 transition-colors";

  return (
    <main className="min-h-screen bg-white text-gray-900 font-sans selection:bg-[#00b14f] selection:text-white">
      {/* ── BREADCRUMB ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <nav aria-label="Breadcrumb" className="text-xs text-gray-500 flex items-center gap-1.5 flex-wrap">
          <Link href="/" className="hover:text-[#00b14f]">Home</Link>
          <span>/</span>
          <Link href="/business/products" className="hover:text-[#00b14f]">Products</Link>
          <span>/</span>
          <span className="text-gray-900 font-semibold">{product.name}</span>
        </nav>
      </div>

      {/* ── HERO: gallery + summary ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Gallery */}
          <div className="lg:col-span-5">
            <div className="relative bg-[#f6f7f8] rounded-3xl h-[360px] sm:h-[460px] p-8 flex items-center justify-center border border-gray-100">
              <img
                src={product.images[selectedImgIndex] || product.images[0]}
                alt={product.imageAlt || product.name}
                className="w-full h-full object-contain"
              />
              {product.isBestSeller && (
                <span className="absolute top-4 left-4 text-[10px] font-extrabold tracking-widest text-white bg-[#00b14f] px-3 py-1 rounded-full uppercase">
                  Best seller
                </span>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="flex items-center gap-3 mt-3">
                {product.images.map((img, idx) => (
                  <button
                    key={img}
                    onClick={() => setSelectedImgIndex(idx)}
                    aria-label={`Show image ${idx + 1}`}
                    className={`w-20 h-20 rounded-2xl bg-[#f6f7f8] border-2 p-2 overflow-hidden cursor-pointer transition-colors ${
                      selectedImgIndex === idx ? "border-[#00b14f]" : "border-transparent hover:border-gray-300"
                    }`}
                  >
                    <img src={img} alt={`${product.imageAlt || product.name} – image ${idx + 1}`} className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="lg:col-span-7 flex flex-col">
            <span className="self-start text-[11px] font-bold tracking-[0.2em] text-[#0f7a3d] uppercase bg-[#00b14f]/10 px-3 py-1 rounded-full">
              {product.power} {ac ? "AC Charger" : "DC Fast Charger"}
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 mt-4 leading-none">{product.name}</h1>
            <p className="text-base md:text-lg font-semibold text-[#0f7a3d] mt-2">{product.subtitle}</p>
            <p className="text-gray-600 text-sm md:text-base leading-relaxed mt-4">{product.description}</p>

            <div className="flex flex-wrap gap-2 mt-5">
              {badges.map(({ icon: Icon, text }) => (
                <span key={text} className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-[#f6f7f8] border border-gray-200 px-3 py-1.5 rounded-full">
                  <Icon className="w-3.5 h-3.5 text-[#00b14f]" />
                  {text}
                </span>
              ))}
            </div>

            {/* Highlights */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
              {product.highlights.map((h) => (
                <div key={`${h.label}-${h.sub}`} className="bg-white border border-gray-200 rounded-2xl px-3 py-3 text-center">
                  <div className="text-base font-extrabold text-gray-900">{h.label}</div>
                  <div className="text-[11px] text-gray-500 font-medium mt-0.5">{h.sub}</div>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="mt-6 bg-[#f2faf5] border border-[#00b14f]/20 rounded-2xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</div>
                  <div className="text-xl font-extrabold text-gray-900">On request</div>
                  <p className="text-xs text-gray-500 mt-0.5">Quotation within one working day, with installation scope.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
                  <button onClick={() => setIsInquiryModalOpen(true)} className={ctaPrimary}>
                    <ShoppingCart className="w-4 h-4" />
                    <span>Order / Enquiry</span>
                  </button>
                  <a href={product.brochure} download className={ctaSecondary}>
                    <Download className="w-4 h-4 text-[#00b14f]" />
                    <span>Download Brochure (PDF)</span>
                  </a>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 pt-4 border-t border-[#00b14f]/15 text-sm">
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-gray-700 hover:text-[#0f7a3d]">
                  <FaWhatsapp className="w-4 h-4 text-[#00b14f]" />
                  WhatsApp
                </a>
                <a href={CONTACT.phoneHref} className="inline-flex items-center gap-1.5 font-semibold text-gray-700 hover:text-[#0f7a3d]">
                  <Phone className="w-4 h-4 text-[#00b14f]" />
                  {CONTACT.phone}
                </a>
                <a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-1.5 font-semibold text-gray-700 hover:text-[#0f7a3d]">
                  <Mail className="w-4 h-4 text-[#00b14f]" />
                  {CONTACT.email}
                </a>
              </div>
            </div>

            <ul className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm text-gray-600">
              {["Free consultation and site survey", "Installation and commissioning", "Manufacturer warranty, AMC available"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#00b14f]" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── IN-PAGE NAV ── */}
      <div className="sticky top-24 z-30 bg-white/95 backdrop-blur border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto">
          {[
            ["#features", "Features"],
            ["#specifications", "Specifications"],
            ["#faq", "FAQ"],
            ["#order", "Order"],
          ].map(([href, label]) => (
            <a key={href} href={href} className="px-4 py-3.5 text-sm font-semibold text-gray-600 hover:text-[#0f7a3d] border-b-2 border-transparent hover:border-[#00b14f] whitespace-nowrap transition-colors">
              {label}
            </a>
          ))}
          <a href={product.brochure} download className="ml-auto my-2 shrink-0 px-4 py-2 rounded-lg text-xs font-bold text-[#0f7a3d] bg-[#00b14f]/10 hover:bg-[#00b14f]/20 flex items-center gap-1.5 transition-colors">
            <FileText className="w-4 h-4" />
            <span>Brochure PDF</span>
          </a>
        </div>
      </div>

      {/* ── FEATURES ── */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 scroll-mt-40">
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900">Key features</h2>
        <p className="text-gray-600 mt-2">{product.subtitle}</p>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {product.features.map((f) => (
            <li key={f} className="flex items-start gap-3 bg-[#f6f7f8] rounded-2xl p-4 text-sm text-gray-800">
              <CheckCircle2 className="w-5 h-5 text-[#00b14f] shrink-0 mt-0.5" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ── SPECIFICATIONS ── */}
      <section id="specifications" className="bg-[#f6f7f8] border-y border-gray-100 scroll-mt-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900">Technical specification</h2>
              <p className="text-gray-600 mt-2">As printed on the {product.name} specification sheet.</p>
            </div>
            <a href={product.brochure} download className={ctaSecondary}>
              <Download className="w-4 h-4 text-[#00b14f]" />
              <span>Spec sheet (PDF)</span>
            </a>
          </div>

          {product.specSheetPending && (
            <div className="mt-6 bg-white border border-[#00b14f]/30 rounded-2xl p-4 text-sm text-gray-700">
              Summary specification. The detailed specification sheet for the {product.name} is shared on request: use Order / Enquiry or download the brochure.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-8">
            {product.specs.map((section) => {
              const Icon = SECTION_ICONS[section.title] ?? Layers;
              return (
                <div key={section.title} className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                  <h3 className="flex items-center gap-2 px-5 py-3.5 bg-gray-900 text-white text-sm font-bold uppercase tracking-wider">
                    <Icon className="w-4 h-4 text-[#00b14f]" />
                    {section.title}
                  </h3>
                  <table className="w-full text-sm">
                    <tbody>
                      {section.rows.map((row, i) => (
                        <tr key={row.label} className={i % 2 ? "bg-white" : "bg-[#fafafa]"}>
                          <th scope="row" className="text-left font-semibold text-gray-600 px-5 py-2.5 w-[42%] align-top">
                            {row.label}
                          </th>
                          <td className="text-gray-900 font-medium px-5 py-2.5 align-top">{row.value}</td>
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
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 scroll-mt-40">
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900">Frequently asked questions</h2>
        <div className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
          {faqs.map((faq, idx) => (
            <div key={faq.q}>
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                aria-expanded={openFaq === idx}
                className="w-full py-4 text-left font-semibold text-gray-900 flex items-center justify-between gap-4 cursor-pointer hover:text-[#0f7a3d]"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-[#00b14f] shrink-0 transition-transform ${openFaq === idx ? "rotate-180" : ""}`} />
              </button>
              {openFaq === idx && <p className="pb-5 text-sm text-gray-600 leading-relaxed">{faq.a}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* ── ORDER ── */}
      <section id="order" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 scroll-mt-40">
        <div className="rounded-3xl bg-gray-900 text-white p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold">Order the {product.name} or ask for a quotation</h2>
            <p className="text-sm text-gray-300 mt-1">Tell us the quantity and the site. We reply with price, delivery and installation scope.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button onClick={() => setIsInquiryModalOpen(true)} className="flex-1 md:flex-none px-6 py-3 rounded-xl bg-[#00b14f] hover:bg-[#22c55e] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer">
              <Mail className="w-4 h-4" />
              <span>Order / Enquiry</span>
            </button>
            <a href={product.brochure} download className="flex-1 md:flex-none px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors">
              <Download className="w-4 h-4" />
              <span>Brochure</span>
            </a>
            <a href={CATALOGUE_PDF} download className="flex-1 md:flex-none px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors">
              <FileText className="w-4 h-4" />
              <span>Full catalogue</span>
            </a>
          </div>
        </div>
      </section>

      {/* ── RELATED ── */}
      {related.length > 0 && (
        <section className="bg-[#f6f7f8] border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">Other {ac ? "AC" : "DC fast"} chargers</h2>
              <Link href="/business/products" className="text-sm font-semibold text-[#0f7a3d] hover:underline inline-flex items-center gap-1">
                All products <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
              {related.map((p) => (
                <Link key={p.id} href={`/business/products/${p.id}`} className="bg-white border border-gray-200 hover:border-[#00b14f]/60 hover:shadow-lg rounded-2xl p-4 flex gap-4 items-center transition-all">
                  <div className="w-24 h-28 shrink-0 bg-[#f6f7f8] rounded-xl p-2 flex items-center justify-center overflow-hidden">
                    <img src={p.images[0]} alt={p.imageAlt} className="w-full h-full object-contain" loading="lazy" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-[#0f7a3d] uppercase tracking-wider">{p.power}</div>
                    <div className="text-lg font-extrabold text-gray-900 leading-tight">{p.name}</div>
                    <div className="text-sm text-gray-600 line-clamp-2 mt-1">{p.subtitle}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── INSTALLATION PROCESS ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <span className="text-[11px] font-bold tracking-[0.25em] text-[#0f7a3d] uppercase">Turnkey deployment</span>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900 mt-2">Installation process</h2>
        </div>
        <ol className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-8">
          {["Consultation", "Site Survey", "Electrical Planning", "Installation", "Testing", "Go Live"].map((title, i) => (
            <li key={title} className="bg-white border border-gray-200 rounded-2xl p-5 text-center">
              <div className="w-10 h-10 rounded-full bg-[#00b14f]/10 text-[#0f7a3d] font-extrabold text-sm flex items-center justify-center mx-auto">{String(i + 1).padStart(2, "0")}</div>
              <div className="text-sm font-bold text-gray-900 mt-3">{title}</div>
            </li>
          ))}
        </ol>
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
