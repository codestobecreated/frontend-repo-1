"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Zap, Download, Phone, Mail, ShoppingCart, FileText, ArrowRight, CheckCircle2, Wrench, Headset } from "lucide-react";
import ProductInquiryModal from "@/components/ProductInquiryModal";
import { products as catalogue, CATALOGUE_PDF, CONTACT, isAcProduct } from "./productData";

/* ─────────────────────────────────────────
   PRODUCT DATA
───────────────────────────────────────── */
export interface ProductItem {
  id: string;
  badge: string;
  isBestSeller?: boolean;
  model: string;
  power: string;
  tagline: string;
  description: string;
  category: "dc-fast" | "ac";
  specsHighlight: string[];
  image: string;
  alt?: string;
  brochure: string;
}

// The catalogue (app/business/products/catalogue.json) is the source: transcribed from the printed spec sheets.
const productsList: ProductItem[] = catalogue.map((d) => {
  const ac = isAcProduct(d);
  return {
    id: d.id,
    badge: `${d.power} ${ac ? "AC" : "DC"}`,
    isBestSeller: d.isBestSeller,
    model: d.name,
    power: d.power,
    tagline: d.subtitle,
    description: d.description,
    category: ac ? "ac" : "dc-fast",
    specsHighlight: d.highlights.slice(0, 4).map((h) => `${h.label} ${h.sub}`),
    image: d.images[0] ?? "",
    alt: d.imageAlt,
    brochure: d.brochure,
  };
});

const TABS = [
  { key: "all", label: "All Products" },
  { key: "dc-fast", label: "DC Fast Chargers" },
  { key: "ac", label: "AC Chargers" },
] as const;

export default function ProductListingPage() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const products = productsList;

  const filteredProducts = products.filter((p) => {
    if (activeCategory === "all") return true;
    if (activeCategory === "dc-fast") return p.category === "dc-fast";
    if (activeCategory === "ac") return p.category === "ac";
    return true;
  });
  const count = (key: string) => (key === "all" ? products.length : products.filter((p) => p.category === key).length);

  const productsSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": "https://reluxelectric.com/business/products#webpage",
        "url": "https://reluxelectric.com/business/products",
        "name": "EV Chargers & Hardware Catalog | Relux Electric",
        "description": "High-performance Make-in-India DC fast chargers and AC charging hardware engineered by Relux Electric.",
        "publisher": { "@id": "https://reluxelectric.com/#organization" },
      },
      {
        "@type": "OfferCatalog",
        "@id": "https://reluxelectric.com/business/products#catalog",
        "name": "Relux EV Chargers Catalog",
        "provider": { "@id": "https://reluxelectric.com/#organization" },
        // Products are quote-only ("Contact for price"), so list them as Products rather than priceless Offers.
        "itemListElement": products.map((p) => ({
          "@type": "Product",
          "@id": `https://reluxelectric.com/business/products/${p.id}#product`,
          "name": `${p.model} ${p.power}`,
          "url": `https://reluxelectric.com/business/products/${p.id}`,
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-white text-gray-900 font-sans selection:bg-[#00b14f] selection:text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productsSchema) }} />

      {/* ── HERO ── */}
      <section className="bg-gradient-to-b from-[#f2faf5] to-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <nav aria-label="Breadcrumb" className="text-xs text-gray-500 mb-5 flex items-center gap-1.5">
            <Link href="/" className="hover:text-[#00b14f]">Home</Link>
            <span>/</span>
            <Link href="/business" className="hover:text-[#00b14f]">Business</Link>
            <span>/</span>
            <span className="text-gray-900 font-semibold">Products</span>
          </nav>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-block text-[11px] font-bold tracking-[0.25em] text-[#0f7a3d] uppercase bg-[#00b14f]/10 px-3 py-1 rounded-full">
                Our Products
              </span>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight mt-4">
                EV Chargers <span className="text-[#00b14f]">Made in India</span>
              </h1>
              <p className="text-gray-600 text-sm md:text-base mt-4 leading-relaxed">
                DC fast chargers from 30 kW to 240 kW and AC chargers from 3.3 kW to 22 kW. Every product page carries the full
                specification, a brochure PDF to download and an Order / Enquiry form.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={CATALOGUE_PDF}
                download
                className="px-5 py-3 rounded-xl bg-[#00b14f] hover:bg-[#0f7a3d] text-white font-bold text-sm flex items-center gap-2 transition-colors shadow-md shadow-[#00b14f]/20"
              >
                <Download className="w-4 h-4" />
                <span>Download Full Catalogue (PDF)</span>
              </a>
              <a
                href={CONTACT.phoneHref}
                className="px-5 py-3 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 text-gray-800 font-bold text-sm flex items-center gap-2 transition-colors"
              >
                <Phone className="w-4 h-4 text-[#00b14f]" />
                <span>{CONTACT.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── FILTER BAR ── */}
      <section className="sticky top-24 z-30 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveCategory(tab.key)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeCategory === tab.key ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {tab.label}
              <span className={`ml-2 text-xs ${activeCategory === tab.key ? "text-gray-300" : "text-gray-500"}`}>{count(tab.key)}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ── PRODUCT GRID ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((p) => (
            <article
              key={p.id}
              className="group bg-white rounded-2xl border border-gray-200 hover:border-[#00b14f]/60 hover:shadow-xl hover:shadow-[#00b14f]/5 transition-all duration-300 flex flex-col overflow-hidden"
            >
              <Link href={`/business/products/${p.id}`} className="relative block bg-[#f6f7f8] h-60 p-6">
                {p.image && (
                  <img
                    src={p.image}
                    alt={p.alt || p.model}
                    className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                )}
                <span className="absolute top-4 left-4 text-[11px] font-bold tracking-wider text-[#0f7a3d] bg-white border border-[#00b14f]/30 px-2.5 py-1 rounded-full">
                  {p.badge}
                </span>
                {p.isBestSeller && (
                  <span className="absolute top-4 right-4 text-[10px] font-extrabold tracking-widest text-white bg-[#00b14f] px-2.5 py-1 rounded-full uppercase">
                    Best seller
                  </span>
                )}
              </Link>

              <div className="p-5 flex flex-col flex-1">
                <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">
                  <Link href={`/business/products/${p.id}`} className="hover:text-[#0f7a3d]">{p.model}</Link>
                </h2>
                <p className="text-sm text-gray-600 mt-1">{p.tagline}</p>

                <ul className="mt-4 space-y-1.5">
                  {p.specsHighlight.map((s) => (
                    <li key={s} className="flex items-center gap-2 text-sm text-gray-700">
                      <CheckCircle2 className="w-4 h-4 text-[#00b14f] shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-5 flex items-center gap-2">
                  <Link
                    href={`/business/products/${p.id}`}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-sm whitespace-nowrap flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => setSelectedProduct(p)}
                    className="py-2.5 px-3 rounded-xl bg-[#00b14f]/10 hover:bg-[#00b14f]/20 text-[#0f7a3d] font-bold text-sm whitespace-nowrap flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title="Order / Enquiry"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Order</span>
                  </button>
                  <a
                    href={p.brochure}
                    download
                    className="p-2.5 rounded-xl border border-gray-200 hover:border-[#00b14f] text-gray-700 hover:text-[#0f7a3d] transition-colors"
                    title={`Download the ${p.model} brochure (PDF)`}
                    aria-label={`Download the ${p.model} brochure (PDF)`}
                  >
                    <FileText className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── WHY RELUX ── */}
      <section className="bg-[#f6f7f8] border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Zap, title: "Made in India, proven on our own network", text: "The same chargers run Relux charging stations across the country." },
            { icon: Wrench, title: "Turnkey installation", text: "Site survey, electrical planning, installation, testing and go-live by our team." },
            { icon: Headset, title: "Service and AMC", text: "Manufacturer warranty, remote monitoring over OCPP 1.6 and annual maintenance contracts." },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-white rounded-2xl border border-gray-200 p-6 flex gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#00b14f]/10 text-[#0f7a3d] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">{title}</h3>
                <p className="text-sm text-gray-600 mt-1">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="rounded-3xl bg-gray-900 text-white p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl md:text-2xl font-extrabold">Need help choosing the right charger?</h3>
            <p className="text-sm text-gray-300 mt-1">Tell us the site and the vehicles. We recommend the model, quote the price and handle the installation.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button
              onClick={() =>
                setSelectedProduct({
                  id: "general-quote",
                  badge: "Custom",
                  model: "Custom Charger Solution",
                  power: "Custom kW",
                  tagline: "Custom EV Charging Setup Inquiry",
                  description: "Custom charger solution for business",
                  category: "dc-fast",
                  specsHighlight: [],
                  image: "",
                  brochure: CATALOGUE_PDF,
                })
              }
              className="flex-1 md:flex-none px-6 py-3 rounded-xl bg-[#00b14f] hover:bg-[#22c55e] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              <span>Request a Quote</span>
            </button>
            <a
              href={CONTACT.phoneHref}
              className="flex-1 md:flex-none px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>Talk to an Expert</span>
            </a>
            <a
              href={CATALOGUE_PDF}
              download
              className="flex-1 md:flex-none px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Catalogue (PDF)</span>
            </a>
          </div>
        </div>
      </section>

      {/* ── PRODUCT ORDER / INQUIRY MODAL ── */}
      <ProductInquiryModal
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        productName={selectedProduct?.model || ""}
        powerTagline={selectedProduct?.tagline}
        productImage={selectedProduct?.image}
      />
    </main>
  );
}
