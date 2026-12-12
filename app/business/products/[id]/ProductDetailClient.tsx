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
  CheckCircle2,
  ShoppingCart,
  FileText,
  Layers,
  BatteryCharging,
  Settings2,
  Radio,
  Thermometer,
  Box,
  Truck,
  Wrench,
  BadgeCheck,
  ArrowRight,
  Check,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";

import { detailedProducts, products, isAcProduct, CONTACT, CATALOGUE_PDF, type ProductDetail } from "../productData";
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

// Rows of the compare table: the first matching spec label wins.
const COMPARE_ROWS: [string, string[]][] = [
  ["Nominal power", ["Nominal Power"]],
  ["Output voltage", ["Output Voltage"]],
  ["Max output", ["Max Power (Single Mode)", "Max Power", "Max Current"]],
  ["Connector", ["Charger to Vehicle", "Plug Type"]],
  ["Display", ["Display"]],
  ["Connectivity", ["External Connection"]],
  ["Protection rating", ["IP Protection"]],
  ["Dimensions", ["Dimensions (W x H x D)"]],
  ["Install", ["Install Method"]],
];

function spec(p: ProductDetail, labels: string[]) {
  for (const label of labels) {
    for (const s of p.specs) {
      const row = s.rows.find((r) => r.label === label);
      if (row) return row.value;
    }
  }
  return "–";
}

export default function ProductDetailClient() {
  const params = useParams();
  const rawId = ((params?.id as string) || "").toLowerCase();
  const product = detailedProducts[rawId] ?? detailedProducts.simha240;
  const ac = isAcProduct(product);

  // The transparent cutout, when there is one, sits better on the light gallery panel than the studio photo.
  const gallery = [product.heroCutout ?? product.images[0], ...product.images.slice(1)];
  const [selectedImg, setSelectedImg] = useState(0);
  const [openSpec, setOpenSpec] = useState<Record<string, boolean>>({ "Input Power": true, "Output Power": true });
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);

  const siblings = products.filter((p) => p.id !== product.id && p.kind === product.kind).slice(0, 3);
  const compare = [product, ...siblings];
  const inputSummary = product.specs.find((s) => s.title === "Input Power")?.rows.map((r) => `${r.label}: ${r.value}`).join(". ");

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

  const btnPrimary =
    "w-full py-3.5 px-5 rounded-xl bg-[#00b14f] hover:bg-[#0f7a3d] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-md shadow-[#00b14f]/20 cursor-pointer";
  const btnSecondary =
    "w-full py-3 px-5 rounded-xl bg-white hover:bg-gray-50 border border-gray-300 text-gray-900 font-bold text-sm flex items-center justify-center gap-2 transition-colors";

  return (
    <main className="min-h-screen bg-white text-gray-900 font-sans selection:bg-[#00b14f] selection:text-white">
      {/* ── BREADCRUMB ── */}
      <div className="border-b border-gray-100">
        <nav aria-label="Breadcrumb" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 text-xs text-gray-500 flex items-center gap-1.5 flex-wrap">
          <Link href="/" className="hover:text-[#00b14f]">Home</Link>
          <span>/</span>
          <Link href="/business/products" className="hover:text-[#00b14f]">Products</Link>
          <span>/</span>
          <Link href="/business/products" className="hover:text-[#00b14f]">{ac ? "AC Chargers" : "DC Fast Chargers"}</Link>
          <span>/</span>
          <span className="text-gray-900 font-semibold">{product.name}</span>
        </nav>
      </div>

      {/* ── GALLERY + BUY BOX ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Gallery */}
          <div className="lg:col-span-7">
            <div className="flex flex-col-reverse sm:flex-row gap-3">
              {gallery.length > 1 && (
                <div className="flex sm:flex-col gap-2">
                  {gallery.map((img, idx) => (
                    <button
                      key={img}
                      onClick={() => setSelectedImg(idx)}
                      aria-label={`Show image ${idx + 1}`}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[#f6f7f8] border-2 p-1.5 overflow-hidden cursor-pointer transition-colors ${
                        selectedImg === idx ? "border-[#00b14f]" : "border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      <img src={img} alt={`${product.imageAlt || product.name} – image ${idx + 1}`} className="w-full h-full object-contain" />
                    </button>
                  ))}
                </div>
              )}
              <div className="relative flex-1 bg-[#f6f7f8] rounded-2xl h-[380px] sm:h-[520px] p-8 flex items-center justify-center">
                <img src={gallery[selectedImg] || gallery[0]} alt={product.imageAlt || product.name} className="max-w-full max-h-full object-contain" />
                <span className="absolute top-4 left-4 text-[11px] font-bold tracking-wider text-[#0f7a3d] bg-white border border-[#00b14f]/30 px-2.5 py-1 rounded-full">
                  {product.power} {ac ? "AC" : "DC"}
                </span>
                {product.isBestSeller && (
                  <span className="absolute top-4 right-4 text-[10px] font-extrabold tracking-widest text-white bg-[#00b14f] px-2.5 py-1 rounded-full uppercase">
                    Best seller
                  </span>
                )}
              </div>
            </div>

            {/* At a glance */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
              {product.highlights.map((h) => (
                <div key={`${h.label}-${h.sub}`} className="rounded-xl border border-gray-200 px-3 py-3 text-center">
                  <div className="text-base font-extrabold text-gray-900 leading-tight">{h.label}</div>
                  <div className="text-[11px] text-gray-500 font-medium mt-0.5">{h.sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Buy box */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28 space-y-5">
              <div>
                <span className="text-[11px] font-bold tracking-[0.2em] text-[#0f7a3d] uppercase">{ac ? "AC Charger" : "DC Fast Charger"} · Made in India</span>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 mt-1.5 leading-tight">{product.name}</h1>
                <p className="text-base font-semibold text-gray-700 mt-1">{product.subtitle}</p>
                <p className="text-sm text-gray-600 leading-relaxed mt-3">{product.description}</p>
              </div>

              <div className="rounded-2xl border border-gray-200 p-5 shadow-sm">
                <div className="flex items-baseline justify-between">
                  <div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</div>
                    <div className="text-2xl font-extrabold text-gray-900">On request</div>
                  </div>
                  <div className="text-xs text-gray-500 text-right">Quotation within<br />one working day</div>
                </div>

                <div className="space-y-2.5 mt-4">
                  <button onClick={() => setIsInquiryModalOpen(true)} className={btnPrimary}>
                    <ShoppingCart className="w-4 h-4" />
                    <span>Order / Enquiry</span>
                  </button>
                  <a href={product.brochure} download className={btnSecondary}>
                    <Download className="w-4 h-4 text-[#00b14f]" />
                    <span>Download Brochure (PDF)</span>
                  </a>
                  <div className="grid grid-cols-2 gap-2.5">
                    <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={btnSecondary}>
                      <FaWhatsapp className="w-4 h-4 text-[#00b14f]" />
                      <span>WhatsApp</span>
                    </a>
                    <a href={CONTACT.phoneHref} className={btnSecondary}>
                      <Phone className="w-4 h-4 text-[#00b14f]" />
                      <span>Call us</span>
                    </a>
                  </div>
                </div>

                <ul className="mt-5 pt-4 border-t border-gray-100 space-y-2.5 text-sm text-gray-700">
                  <li className="flex items-center gap-2.5"><Truck className="w-4 h-4 text-[#00b14f]" /> Delivery across India</li>
                  <li className="flex items-center gap-2.5"><Wrench className="w-4 h-4 text-[#00b14f]" /> Free site survey, installation and commissioning</li>
                  <li className="flex items-center gap-2.5"><BadgeCheck className="w-4 h-4 text-[#00b14f]" /> Manufacturer warranty, AMC available</li>
                </ul>
              </div>

              <p className="text-xs text-gray-500">
                Questions? Write to{" "}
                <a href={`mailto:${CONTACT.email}`} className="text-[#0f7a3d] font-semibold hover:underline">{CONTACT.email}</a>{" "}
                or call {CONTACT.phone}.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── OVERVIEW ── */}
      <section className="bg-[#f6f7f8] border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">Overview</h2>
            <p className="text-sm text-gray-600 mt-3 leading-relaxed">{product.description}</p>
          </div>
          <ul className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-3">
            {product.features.map((f) => (
              <li key={f} className="flex items-start gap-3 bg-white rounded-xl border border-gray-200 p-4 text-sm text-gray-800">
                <CheckCircle2 className="w-5 h-5 text-[#00b14f] shrink-0 mt-0.5" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── SPECIFICATIONS (accordion) ── */}
      <section id="specifications" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 scroll-mt-28">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">Technical specifications</h2>
            <p className="text-sm text-gray-600 mt-1">As printed on the {product.name} specification sheet.</p>
          </div>
          <a href={product.brochure} download className="inline-flex items-center gap-2 text-sm font-bold text-[#0f7a3d] hover:underline">
            <FileText className="w-4 h-4" />
            Spec sheet (PDF)
          </a>
        </div>
        {product.specSheetPending && (
          <div className="mt-5 rounded-xl border border-[#00b14f]/30 bg-[#f2faf5] p-4 text-sm text-gray-700">
            Summary specification. The detailed specification sheet for the {product.name} is shared on request: use Order / Enquiry or download the brochure.
          </div>
        )}
        <div className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
          {product.specs.map((section) => {
            const Icon = SECTION_ICONS[section.title] ?? Layers;
            const open = openSpec[section.title] ?? false;
            return (
              <div key={section.title}>
                <button
                  onClick={() => setOpenSpec((s) => ({ ...s, [section.title]: !open }))}
                  aria-expanded={open}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:text-[#0f7a3d]"
                >
                  <span className="flex items-center gap-3 font-bold text-gray-900">
                    <span className="w-8 h-8 rounded-lg bg-[#00b14f]/10 text-[#0f7a3d] flex items-center justify-center"><Icon className="w-4 h-4" /></span>
                    {section.title}
                    <span className="text-xs font-medium text-gray-400">{section.rows.length} items</span>
                  </span>
                  <ChevronDown className={`w-5 h-5 text-gray-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                {open && (
                  <dl className="pb-5 pl-0 sm:pl-11 grid grid-cols-1 md:grid-cols-2 gap-x-10">
                    {section.rows.map((row) => (
                      <div key={row.label} className="flex items-start justify-between gap-4 py-2.5 border-b border-gray-100 text-sm">
                        <dt className="text-gray-500 shrink-0">{row.label}</dt>
                        <dd className="font-semibold text-gray-900 text-right">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── COMPARE ── */}
      {siblings.length > 0 && (
        <section className="bg-[#f6f7f8] border-y border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">Compare {ac ? "AC chargers" : "DC fast chargers"}</h2>
            <p className="text-sm text-gray-600 mt-1">The {product.name} next to the other Relux {ac ? "AC" : "DC"} models.</p>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-200 bg-white">
              <table className="w-full text-sm min-w-[720px]">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left px-5 py-4 text-xs font-bold uppercase tracking-wider text-gray-500 w-44">Model</th>
                    {compare.map((p) => (
                      <th key={p.id} className={`px-4 py-4 text-center align-bottom ${p.id === product.id ? "bg-[#f2faf5]" : ""}`}>
                        <div className="w-20 h-20 mx-auto bg-[#f6f7f8] rounded-xl p-2 flex items-center justify-center">
                          <img src={p.heroCutout ?? p.images[0]} alt={p.imageAlt} className="max-w-full max-h-full object-contain" loading="lazy" />
                        </div>
                        <div className="mt-2 font-extrabold text-gray-900">
                          {p.id === product.id ? p.name : <Link href={`/business/products/${p.id}`} className="hover:text-[#0f7a3d]">{p.name}</Link>}
                        </div>
                        <div className="text-xs text-gray-500 font-medium">{p.power}</div>
                        {p.id === product.id && <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#0f7a3d] uppercase tracking-wider"><Check className="w-3 h-3" /> This model</div>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARE_ROWS.map(([label, keys], i) => (
                    <tr key={label} className={i % 2 ? "" : "bg-gray-50/60"}>
                      <th scope="row" className="text-left px-5 py-3 font-semibold text-gray-600">{label}</th>
                      {compare.map((p) => (
                        <td key={p.id} className={`px-4 py-3 text-center text-gray-900 ${p.id === product.id ? "bg-[#f2faf5] font-semibold" : ""}`}>{spec(p, keys)}</td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <td className="px-5 py-4" />
                    {compare.map((p) => (
                      <td key={p.id} className={`px-4 py-4 text-center ${p.id === product.id ? "bg-[#f2faf5]" : ""}`}>
                        {p.id === product.id ? (
                          <button onClick={() => setIsInquiryModalOpen(true)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#00b14f] hover:bg-[#0f7a3d] text-white text-xs font-bold cursor-pointer">
                            <ShoppingCart className="w-3.5 h-3.5" /> Order
                          </button>
                        ) : (
                          <Link href={`/business/products/${p.id}`} className="inline-flex items-center gap-1 px-4 py-2 rounded-lg border border-gray-300 hover:border-[#00b14f] text-xs font-bold text-gray-800">
                            View <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* ── FAQ ── */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">Frequently asked questions</h2>
        <div className="mt-5 divide-y divide-gray-200 border-y border-gray-200">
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

      {/* ── CTA ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="rounded-3xl bg-[#f2faf5] border border-[#00b14f]/20 p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold text-gray-900">Ready to order the {product.name}?</h2>
            <p className="text-sm text-gray-600 mt-1">Tell us the quantity and the site. We reply with price, delivery and installation scope.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button onClick={() => setIsInquiryModalOpen(true)} className="flex-1 md:flex-none px-6 py-3 rounded-xl bg-[#00b14f] hover:bg-[#0f7a3d] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer">
              <Mail className="w-4 h-4" /> Order / Enquiry
            </button>
            <a href={CATALOGUE_PDF} download className="flex-1 md:flex-none px-5 py-3 rounded-xl bg-white border border-gray-300 text-gray-900 font-bold text-sm flex items-center justify-center gap-2">
              <FileText className="w-4 h-4 text-[#00b14f]" /> Full catalogue (PDF)
            </a>
          </div>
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
