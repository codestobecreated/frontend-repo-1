"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Zap,
  ArrowRight,
  Shield,
  Wifi,
  Thermometer,
  Check,
  Phone,
  Mail,
  Award,
  ChevronRight,
  BatteryCharging,
  Download,
  Star,
  Maximize2,
  Video,
  RotateCw,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  FileText,
  Layers,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";

/* ─────────────────────────────────────────
   PRODUCT DETAIL DATA ENGINE
───────────────────────────────────────── */
import { detailedProducts, type ProductDetail } from "../productData";

import ProductInquiryModal from "@/components/ProductInquiryModal";
import { BASE_URL } from "@/app/ui/baceurl";

const getFullImageUrl = (path: string) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const finalPath = cleanPath.startsWith("/media/") ? cleanPath : `/media${cleanPath}`;
  return `${BASE_URL}${finalPath}`;
};

export default function ProductDetailClient() {
  const params = useParams();
  const rawId = (params?.id as string) || "simha240";
  const idKey = detailedProducts[rawId.toLowerCase()] ? rawId.toLowerCase() : "simha240";

  // Start with local static data as the default/fallback
  const [product, setProduct] = useState<ProductDetail>(detailedProducts[idKey]);

  useEffect(() => {
    async function fetchFromBackend() {
      try {
        const res = await fetch(`${BASE_URL}/api/products/${rawId.toLowerCase()}/`);
        if (!res.ok) return;
        const d = await res.json();

        // Build the images array: primary image first, then gallery images
        const primaryImg: string = d.image_url || d.image || "";
        const galleryImgs: string[] = (d.gallery_images || []).map((g: any) => g.image_url || g.image || "");
        const allImages: string[] = [
          ...(primaryImg ? [getFullImageUrl(primaryImg)] : []),
          ...galleryImgs.map((g) => getFullImageUrl(g)).filter(Boolean),
        ];

        setProduct((prev) => ({
          ...prev,
          id: d.product_id || prev.id,
          name: d.model || prev.name,
          power: d.power || prev.power,
          subtitle: d.subtitle || prev.subtitle,
          isBestSeller: d.is_bestseller ?? prev.isBestSeller,
          rating: parseFloat(d.rating) || prev.rating,
          reviewsCount: d.reviews_count ?? prev.reviewsCount,
          description: d.description || prev.description,
          priceText: d.price_text || prev.priceText,
          stockStatus: d.stock_status || prev.stockStatus,
          images: allImages.length > 0 ? allImages : prev.images,
          imageAlt: d.alt_text || prev.imageAlt,
          specsHighlightsBar: d.specs_highlights_bar?.length ? d.specs_highlights_bar : prev.specsHighlightsBar,
          electricalSpecs: d.electrical_specs?.length ? d.electrical_specs : prev.electricalSpecs,
          inputSpecs: d.input_specs?.length ? d.input_specs : prev.inputSpecs,
          outputSpecs: d.output_specs?.length ? d.output_specs : prev.outputSpecs,
          connectivitySpecs: d.connectivity_specs?.length ? d.connectivity_specs : prev.connectivitySpecs,
          uiSpecs: d.ui_specs?.length ? d.ui_specs : prev.uiSpecs,
          mechanicalSpecs: d.mechanical_specs?.length ? d.mechanical_specs : prev.mechanicalSpecs,
          safetySpecs: d.safety_specs?.length ? d.safety_specs : prev.safetySpecs,
        }));
      } catch (err) {
        console.warn("Product detail: using local fallback", err);
      }
    }
    fetchFromBackend();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawId]);

  const [selectedImgIndex, setSelectedImgIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<"description" | "specifications" | "downloads" | "faq">("description");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);

  const faqs = [
    {
      q: `What vehicles are compatible with ${product.name}?`,
      a: `${product.name} features dual CCS2 connector guns operating from 200V to 1000V DC, making it compatible with all major electric cars, buses, and commercial heavy-duty electric trucks in India (Tata, MG, BYD, Mahindra, Volvo, Eicher, etc.).`,
    },
    {
      q: "Does it support OCPP and remote monitoring?",
      a: "Yes, all Relux Electric DC Fast Chargers natively support OCPP 1.6 J protocol for seamless integration with Central Management Systems (CMS), enabling real-time monitoring, remote diagnostics, and automated payment gateway settlement.",
    },
    {
      q: "What is the warranty period?",
      a: "All Relux Electric commercial chargers come with a 2-Year Standard Manufacturer Warranty, with options to extend up to 5 Years via Annual Maintenance Contracts (AMC).",
    },
    {
      q: "What is the installation requirement?",
      a: "Requires a 3-Phase HT/LT connection with appropriate MCCB incomer protection and dedicated earthing. Our engineering team provides full site survey, electrical layout planning, and installation support.",
    },
    {
      q: "Is RFID authentication available?",
      a: "Yes, user authentication is supported via RFID cards, Mobile App, or manual admin authorization.",
    },
    {
      q: "What is the cable length?",
      a: "Standard length is 5 meters (ARAI approved), customizable up to 7 meters upon request for specific depot requirements.",
    },
  ];

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white selection:bg-[#4ade80] selection:text-black font-sans">

      {/* ── TOP HERO PRODUCT GRID (Image Gallery + Details + Sticky Quote Card) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">

          {/* LEFT: Image Gallery (5 Cols) — only rendered when backend provides images */}
          {product.images.length > 0 && (
            <div className="lg:col-span-5 flex flex-col gap-4">
              {/* Main Preview */}
              <div className="relative w-full h-[380px] sm:h-[450px] bg-[#0d0d0d] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex items-center justify-center p-6 group">
                <img
                  src={getFullImageUrl(product.images[selectedImgIndex] || product.images[0])}
                  alt={product.imageAlt || product.name}
                  className="w-full h-full object-contain p-4 transition-all duration-300 group-hover:scale-105"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
                {product.isBestSeller && (
                  <div className="absolute top-4 left-4 z-10 bg-[#4ade80] text-black text-[10px] font-black tracking-widest px-3 py-1 rounded-full uppercase shadow-lg">
                    BEST SELLER
                  </div>
                )}
              </div>

              {/* Thumbnails Row — only show if more than 1 image */}
              {product.images.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-1">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImgIndex(idx)}
                      className={`relative w-20 h-20 rounded-2xl bg-[#0d0d0d] border transition-all overflow-hidden shrink-0 cursor-pointer ${selectedImgIndex === idx
                        ? "border-[#4ade80] shadow-lg shadow-[#4ade80]/20 scale-95"
                        : "border-white/10 opacity-60 hover:opacity-100 hover:border-white/30"
                        }`}
                    >
                      <img src={getFullImageUrl(img)} alt={`${product.imageAlt || product.name} – image ${idx + 1}`} className="w-full h-full object-contain p-2" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CENTER: Main Info & Highlights (4 Cols) */}
          <div className="lg:col-span-4 flex flex-col justify-between space-y-5">
            <div>
              <span className="text-[10px] font-black text-[#4ade80] uppercase tracking-widest bg-[#4ade80]/10 border border-[#4ade80]/30 px-3 py-1 rounded-full inline-block mb-3">
                {product.power} {/\bAC\b/.test(product.subtitle) ? "AC CHARGER" : "DC FAST CHARGER"}
              </span>

              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight uppercase leading-none">
                {product.name}
              </h1>
              <p className="text-sm font-bold text-[#4ade80] mt-1">{product.subtitle}</p>

              {/* Rating — only real reviews from the backend */}
              {product.reviewsCount > 0 && product.rating > 0 && (
              <div className="flex items-center gap-2 mt-3 text-xs text-zinc-400">
                <div className="flex items-center text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span className="ml-1 font-extrabold text-white text-sm">{product.rating}</span>
                </div>
                <span>({product.reviewsCount} Customer Reviews)</span>
              </div>
              )}

              {/* Description */}
              <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed mt-4">
                {product.description}
              </p>

              {/* Highlight Badges (4 Grid) */}
              <div className="grid grid-cols-2 gap-2.5 mt-6">
                <div className="bg-[#121212] border border-white/10 rounded-xl p-3 flex items-center gap-2.5">
                  <Zap className="w-4 h-4 text-[#4ade80] shrink-0" />
                  <span className="text-xs font-bold text-white">Ultra Fast Charging</span>
                </div>
                <div className="bg-[#121212] border border-white/10 rounded-xl p-3 flex items-center gap-2.5">
                  <Award className="w-4 h-4 text-[#4ade80] shrink-0" />
                  <span className="text-xs font-bold text-white">Make in India</span>
                </div>
                <div className="bg-[#121212] border border-white/10 rounded-xl p-3 flex items-center gap-2.5">
                  <Shield className="w-4 h-4 text-[#4ade80] shrink-0" />
                  <span className="text-xs font-bold text-white">ARAI Certified</span>
                </div>
                <div className="bg-[#121212] border border-white/10 rounded-xl p-3 flex items-center gap-2.5">
                  <Wifi className="w-4 h-4 text-[#4ade80] shrink-0" />
                  <span className="text-xs font-bold text-white">OCPP 1.6 Ready</span>
                </div>
              </div>
            </div>


          </div>

          {/* RIGHT: Sticky Quote & Order Box (3 Cols - Matching Image 1 Sidebar) */}
          <div className="lg:col-span-3">
            <div className="bg-[#0c0c0c] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5 sticky top-24">

              {/* Price & Stock */}
              <div>
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Price</span>
                <div className="text-2xl font-black text-white tracking-tight mt-0.5">{product.priceText}</div>
                {product.stockStatus && (
                  <div className="flex items-center gap-2 mt-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#4ade80] animate-pulse" />
                    <span className="text-xs font-bold text-[#4ade80]">{product.stockStatus}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={() => setIsInquiryModalOpen(true)}
                  className="w-full py-3 px-4 rounded-xl bg-[#4ade80] hover:bg-[#22c55e] text-black font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#4ade80]/25 cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  <span>Get a Quotation</span>
                </button>


              </div>

              {/* Value Addition List */}
              <ul className="space-y-2 text-xs text-zinc-300 border-t border-white/10 pt-4">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#4ade80]" />
                  <span>Free Consultation</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#4ade80]" />
                  <span>Installation Support</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#4ade80]" />
                  <span>Warranty Included</span>
                </li>
              </ul>



            </div>
          </div>

        </div>
      </section>

      {/* ── 8 SPEC HIGHLIGHTS CHIPS BAR ── */}
      <section className="border-y border-white/10 bg-[#080808] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {product.specsHighlightsBar.map((item, idx) => (
              <div key={idx} className="bg-[#0e0e0e] border border-white/10 rounded-2xl p-3 text-center flex flex-col justify-center">
                <div className="text-sm font-black text-[#4ade80]">{item.label}</div>
                <div className="text-[10px] text-zinc-400 font-semibold">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DETAIL TABS SECTION (Description, Specs, Downloads, FAQ) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Tab Headers */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-4 overflow-x-auto custom-scrollbar mb-8">
          <button
            onClick={() => setActiveTab("description")}
            className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${activeTab === "description"
              ? "bg-[#4ade80] text-black shadow-lg shadow-[#4ade80]/25"
              : "bg-[#121212] border border-white/10 text-zinc-300 hover:text-white"
              }`}
          >
            Description
          </button>

          <button
            onClick={() => setActiveTab("specifications")}
            className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${activeTab === "specifications"
              ? "bg-[#4ade80] text-black shadow-lg shadow-[#4ade80]/25"
              : "bg-[#121212] border border-white/10 text-zinc-300 hover:text-white"
              }`}
          >
            Specifications
          </button>



          <button
            onClick={() => setActiveTab("faq")}
            className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${activeTab === "faq"
              ? "bg-[#4ade80] text-black shadow-lg shadow-[#4ade80]/25"
              : "bg-[#121212] border border-white/10 text-zinc-300 hover:text-white"
              }`}
          >
            FAQ
          </button>
        </div>

        {/* TAB 1: DESCRIPTION */}
        {activeTab === "description" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="bg-[#0c0c0c] border border-white/10 rounded-3xl p-6 md:p-8 space-y-4">
              <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
                Powering the Future with Unmatched Speed &amp; Reliability
              </h2>
              <p className="text-zinc-300 text-xs md:text-sm leading-relaxed">
                The {product.name} is a next-generation {product.power} Dual Gun DC Fast Charger engineered for high-performance charging of commercial EVs, buses, and next-gen passenger vehicles. Built for reliability, safety and smart connectivity.
              </p>

              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs md:text-sm text-zinc-300 pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
                  <span>200V – 1000V DC wide output range</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
                  <span>Intelligent power distribution algorithm</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
                  <span>High efficiency &gt; 95% minimizing energy loss</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
                  <span>Advanced multi-layer safety protection array</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
                  <span>Remote uptime monitoring with OCPP 1.6 protocol</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
                  <span>Designed &amp; Manufactured in Chennai, India</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* TAB 2: SPECIFICATIONS GRID */}
        {activeTab === "specifications" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
            {/* Electrical Specs */}
            <div className="bg-[#0c0c0c] border border-white/10 rounded-3xl p-6 space-y-4">
              <h3 className="text-sm font-black text-[#4ade80] uppercase tracking-wider flex items-center gap-2 border-b border-white/10 pb-3">
                <Zap className="w-4 h-4" />
                <span>Electrical Specifications</span>
              </h3>
              <div className="divide-y divide-white/5 text-xs">
                {product.electricalSpecs.map((item, idx) => (
                  <div key={idx} className="py-2 flex items-center justify-between">
                    <span className="text-zinc-400">{item.label}</span>
                    <span className="font-bold text-white text-right">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Input Infrastructure */}
            <div className="bg-[#0c0c0c] border border-white/10 rounded-3xl p-6 space-y-4">
              <h3 className="text-sm font-black text-[#4ade80] uppercase tracking-wider flex items-center gap-2 border-b border-white/10 pb-3">
                <Layers className="w-4 h-4" />
                <span>Input Infrastructure</span>
              </h3>
              <div className="divide-y divide-white/5 text-xs">
                {product.inputSpecs.map((item, idx) => (
                  <div key={idx} className="py-2 flex items-center justify-between">
                    <span className="text-zinc-400">{item.label}</span>
                    <span className="font-bold text-white text-right">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Output & Charging */}
            <div className="bg-[#0c0c0c] border border-white/10 rounded-3xl p-6 space-y-4">
              <h3 className="text-sm font-black text-[#4ade80] uppercase tracking-wider flex items-center gap-2 border-b border-white/10 pb-3">
                <BatteryCharging className="w-4 h-4" />
                <span>Output &amp; Charging</span>
              </h3>
              <div className="divide-y divide-white/5 text-xs">
                {product.outputSpecs.map((item, idx) => (
                  <div key={idx} className="py-2 flex items-center justify-between">
                    <span className="text-zinc-400">{item.label}</span>
                    <span className="font-bold text-white text-right">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}



        {/* TAB 4: FAQ */}
        {activeTab === "faq" && (
          <div className="max-w-4xl mx-auto space-y-4 animate-in fade-in duration-200">
            {faqs.map((faq, idx) => (
              <div key={idx} className="bg-[#0c0c0c] border border-white/10 rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-5 text-left font-extrabold text-sm text-white flex items-center justify-between hover:bg-[#121212] transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {openFaq === idx ? (
                    <ChevronUp className="w-4 h-4 text-[#4ade80]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-zinc-400" />
                  )}
                </button>

                {openFaq === idx && (
                  <div className="p-5 pt-0 text-xs md:text-sm text-zinc-300 leading-relaxed border-t border-white/5">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

      </section>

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
            ].map((step, idx) => (
              <div key={idx} className="bg-[#0c0c0c] border border-white/10 rounded-2xl p-5 text-center space-y-2 hover:border-[#4ade80]/50 transition-all">
                <div className="w-10 h-10 rounded-full bg-[#4ade80]/15 text-[#4ade80] font-black text-xs flex items-center justify-center mx-auto">
                  {step.num}
                </div>
                <h4 className="text-xs font-black text-white uppercase">{step.title}</h4>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRODUCT INQUIRY MODAL ── */}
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
