"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiPhone, FiMail, FiMapPin, FiSend, FiUpload, FiCrosshair, FiCheck } from "react-icons/fi";
import { BASE_URL } from "@/app/ui/baceurl";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { STATES as states, CITIES as citiesByState } from "@/app/ui/states-cities";
import { showThankYou } from "@/app/ui/analytics";


interface ZeroModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ZeroModal = ({ isOpen, onClose }: ZeroModalProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    state: "SELECT STATE",
    city: "SELECT CITY",
    landSize: "",
    landUnit: "SQ.FT",
    electricity: "YES",
    message: "",
    liveLocation: ""
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const previouslyFocused = useRef<HTMLElement | null>(null);

  // Remember the element that opened the modal and return focus to it on close
  useEffect(() => {
    if (!isOpen) return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;
    return () => {
      previouslyFocused.current?.focus?.();
      previouslyFocused.current = null;
    };
  }, [isOpen]);

  // Handle escape key to close
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  // Sync URL status with state!
  const showSuccess = success || searchParams.get("status") === "success";

  // Handle direct success URL navigation timeout
  useEffect(() => {
    if (searchParams.get("status") === "success" && !success) {
      const timer = setTimeout(() => {
        router.push(pathname, { scroll: false });
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [searchParams, success, router, pathname, onClose]);

  if (!isOpen) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "state") {
      setFormData(prev => ({
        ...prev,
        state: value,
        city: "SELECT CITY"
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const currentCities = formData.state && formData.state !== "SELECT STATE" ? citiesByState[formData.state] || [] : [];

  // Optional: fills "Live Location" with a Google Maps link to where the visitor is now (the browser asks first).
  // The visitor can also type a place or paste a link, or leave it empty.
  const handleUseMyLocation = () => {
    setLocationError("");
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationError("Location is not available in this browser. You can type it instead.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        setFormData((prev) => ({ ...prev, liveLocation: `https://www.google.com/maps?q=${lat},${lng}` }));
        setLocating(false);
      },
      (err) => {
        setLocationError(
          err.code === err.PERMISSION_DENIED
            ? "Location permission was not given. You can type the location instead."
            : "Could not get your location. You can type it instead."
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.phone) {
      setError("Please fill out Name, Email, and Phone Number.");
      return;
    }
    setLoading(true);
    setError("");

    const data = new FormData();
    data.append("full_name", formData.fullName);
    data.append("email", formData.email.toLowerCase());
    data.append("phone", formData.phone);
    data.append("address", formData.address);
    data.append("state", formData.state === "SELECT STATE" ? "" : formData.state);
    data.append("city", formData.city === "SELECT CITY" ? "" : formData.city);
    data.append("land_size", formData.landSize);
    data.append("land_unit", formData.landUnit);
    data.append("electricity_connection", formData.electricity);
    data.append("message", formData.message);
    if (formData.liveLocation.trim()) data.append("location_offered", formData.liveLocation.trim());
    if (file) {
      data.append("land_photo", file);
    }

    try {
      const response = await fetch(`${BASE_URL}/api/zero-investment/`, {
        method: "POST",
        body: data,
      });

      if (response.ok) {
        showThankYou("zero_investment_enquiry");
        setSuccess(true);
        setFormData({
          fullName: "",
          email: "",
          phone: "",
          address: "",
          state: "SELECT STATE",
          city: "SELECT CITY",
          landSize: "",
          landUnit: "SQ.FT",
          electricity: "YES",
          message: "",
          liveLocation: ""
        });
        setFile(null);
        setLocationError("");
        router.push(`${pathname}?status=success`, { scroll: false });
        setTimeout(() => {
          router.push(pathname, { scroll: false });
          onClose();
          setSuccess(false);
        }, 3000);
      } else {
        const errData = await response.json();
        setError(JSON.stringify(errData) || "Something went wrong.");
      }
    } catch (err) {
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Look of the franchise enquiry modal (franchise/include/EnquiryModal.tsx); every text, field and option is
  // the zero-investment form's own, unchanged. Each field's text stays as its placeholder and its accessible name.
  const fieldClass =
    "w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3.5 text-white text-[10px] font-bold focus:outline-none focus:border-[#00b14f] transition-all placeholder:text-white/40 tracking-widest";
  // Typed text is upper-case like the original form, except email and the location link.
  const upperFieldClass = `${fieldClass} uppercase`;
  const selectClass =
    "w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3.5 text-white text-[10px] font-bold uppercase tracking-widest focus:outline-none focus:border-[#00b14f] appearance-none cursor-pointer";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-100 flex items-center justify-center px-4 md:px-6">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/90 backdrop-blur-sm"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="zero-modal-title"
          className="relative w-full max-w-5xl bg-[#050505] border border-white/10 rounded-2xl md:rounded-[2.5rem] overflow-hidden shadow-[0_0_100px_rgba(0,177,79,0.25)] flex flex-col md:flex-row max-h-[90vh] font-poppins"
          style={{ fontFamily: '"Poppins", "Poppins Fallback", var(--font-poppins), sans-serif' }}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 md:top-6 md:right-6 z-50 w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-[#ea3323] transition-colors"
          >
            <FiX className="w-4 h-4 md:w-5 md:h-5" />
          </button>

          {/* Left Panel: Information Section - Hidden on Mobile */}
          <div className="hidden md:flex md:w-[35%] p-8 md:p-12 bg-linear-to-br from-[#0a1a10] to-[#050505] flex-col justify-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[#00b14f]/5 blur-[80px] rounded-full pointer-events-none" />

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <span className="w-8 h-[2px] bg-[#00b14f]" />
                <span className="text-[#00b14f] text-[10px] font-black uppercase tracking-[0.3em]">Inquiry</span>
              </div>
              <h2 id="zero-modal-title" className="text-3xl md:text-4xl font-black text-white tracking-tighter uppercase mb-6 leading-none">
                LOCATION <br />
                <span className="text-[#00b14f]">PARTNER.</span>
              </h2>
              <p className="text-white/70 text-[16px] leading-relaxed mb-10 max-w-xs">
                The EV industry is expanding at an unprecedented rate. Secure your position as a location partner.
              </p>

              <div className="space-y-6">
                {[
                  { icon: FiPhone, label: "CALL US", val: "+91 98848 66993", href: "tel:+919884866993" },
                  { icon: FiMail, label: "EMAIL", val: "enquiry@reluxelectric.com" },
                  { icon: FiMapPin, label: "VISIT", val: "CHENNAI, INDIA" }
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-4 group">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[#00b14f] group-hover:bg-[#00b14f] group-hover:text-white transition-all border border-white/5 shrink-0">
                      <item.icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-white/30 text-[9px] font-black uppercase tracking-widest">{item.label}</h3>
                      <p className="text-white/70 text-[11px] md:text-xs font-bold tracking-tight truncate">
                        {"href" in item && item.href ? <a href={item.href}>{item.val}</a> : item.val}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel: Form Section */}
          {/* Still scrolls on short screens, but no visible scrollbar */}
          <div className="w-full md:w-[65%] p-6 md:px-12 md:py-10 bg-black/50 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {/* Mobile Header */}
            <div className="md:hidden pr-8 mb-8">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-px bg-[#00b14f]" />
                <span className="text-[#00b14f] text-[8px] font-black uppercase tracking-[0.3em]">Partner Inquiry</span>
              </div>
              <p className="text-2xl font-black text-white leading-tight uppercase tracking-tighter">
                LOCATION <span className="text-[#00b14f]">PARTNER</span>
              </p>
            </div>

            {showSuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-10 md:py-16 text-center space-y-6"
              >
                <div className="w-16 h-16 rounded-full bg-[#00b14f]/10 border border-[#00b14f]/20 flex items-center justify-center text-[#00b14f]">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
                </div>
                <h3 className="text-xl font-black text-white uppercase tracking-wider">Inquiry Received!</h3>
                <p className="text-white/40 text-[10px] max-w-xs leading-relaxed">
                  Thank you for partnering with Relux Electric. Our investment committee will review your site layout and get in touch within 24 hours.
                </p>
              </motion.div>
            ) : (
              <form
                className="space-y-4"
                onSubmit={handleSubmit}
                {...({
                  "tool-name": "submit_zero_investment_modal",
                  "tool-description": "Submit a quick Zero Investment EV Charger Host Application"
                } as any)}
              >
                {error && (
                  <div role="alert" className="p-4 rounded-xl text-center text-[10px] font-black uppercase tracking-widest bg-[#ea3323]/20 text-[#ea3323] border border-[#ea3323]/30">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} placeholder="FULL NAME *" aria-label="Full name" required className={upperFieldClass} />
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="EMAIL ADDRESS *" aria-label="Email address" required className={fieldClass} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="PHONE NUMBER *" aria-label="Phone number" required className={upperFieldClass} />
                  <input type="text" name="address" value={formData.address} onChange={handleInputChange} placeholder="PROPERTY ADDRESS" aria-label="Property address" className={upperFieldClass} />
                </div>

                {/* Optional live location: one field with a map pin, and a "Detect" button inside it that fills a
                    Google Maps link from the browser. It can also be typed / pasted, or left empty. */}
                <div className="space-y-1.5">
                  <div className="relative">
                    <FiMapPin
                      aria-hidden="true"
                      className={`pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors ${formData.liveLocation ? "text-[#00b14f]" : "text-white/30"}`}
                    />
                    <input
                      id="zero-liveLocation"
                      type="text"
                      name="liveLocation"
                      value={formData.liveLocation}
                      onChange={handleInputChange}
                      placeholder="LIVE LOCATION (OPTIONAL)"
                      aria-label="Live location (optional)"
                      className={`${fieldClass} pl-12 pr-14 sm:pr-32 truncate`}
                    />
                    <button
                      type="button"
                      onClick={handleUseMyLocation}
                      disabled={locating}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-lg bg-[#00b14f] px-2.5 sm:px-3.5 py-2 text-[9px] font-black uppercase tracking-widest text-white shadow-lg shadow-[#00b14f]/20 transition-colors hover:bg-white hover:text-black disabled:opacity-70 cursor-pointer"
                    >
                      <FiCrosshair className={`h-3.5 w-3.5 ${locating ? "animate-spin" : ""}`} aria-hidden="true" />
                      <span className="sr-only sm:not-sr-only">{locating ? "Locating..." : formData.liveLocation ? "Update" : "Detect"}</span>
                    </button>
                  </div>
                  {locationError ? (
                    <p role="status" className="pl-1 text-[10px] font-bold text-[#ea3323]">{locationError}</p>
                  ) : (
                    formData.liveLocation.startsWith("https://www.google.com/maps") && (
                      <p className="flex items-center gap-3 pl-1 text-[10px] font-bold tracking-wider">
                        <span className="inline-flex items-center gap-1 text-[#00b14f]">
                          <FiCheck className="h-3 w-3" aria-hidden="true" /> Location added
                        </span>
                        <a href={formData.liveLocation} target="_blank" rel="noopener noreferrer" className="text-white/50 underline-offset-2 hover:text-white hover:underline">
                          View on map
                        </a>
                        <button
                          type="button"
                          onClick={() => setFormData((prev) => ({ ...prev, liveLocation: "" }))}
                          className="text-white/50 underline-offset-2 hover:text-[#ea3323] hover:underline cursor-pointer"
                        >
                          Clear
                        </button>
                      </p>
                    )
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <select name="state" value={formData.state} onChange={handleInputChange} aria-label="State" className={selectClass}>
                    <option className="bg-black text-white" value="SELECT STATE">SELECT STATE</option>
                    {states.map((s) => (
                      <option key={s} className="bg-black text-white" value={s}>{s.toUpperCase()}</option>
                    ))}
                  </select>
                  <select
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    disabled={formData.state === "SELECT STATE"}
                    aria-label="City"
                    className={`${selectClass} disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <option className="bg-black text-white" value="SELECT CITY">SELECT CITY</option>
                    {currentCities.map((c) => (
                      <option key={c} className="bg-black text-white" value={c}>{c.toUpperCase()}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input type="number" name="landSize" value={formData.landSize} onChange={handleInputChange} placeholder="LAND SIZE" aria-label="Land size" className={upperFieldClass} />
                  <select name="landUnit" value={formData.landUnit} onChange={handleInputChange} aria-label="Land size unit" className={selectClass}>
                    <option className="bg-black text-white" value="SQ.FT">SQ.FT</option>
                    <option className="bg-black text-white" value="ACRES">ACRES</option>
                  </select>
                </div>

                <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-5 py-3.5">
                  <span className="text-[10px] text-white/60 uppercase font-black tracking-widest">Electricity Connection</span>
                  <div className="flex items-center gap-6">
                    {["YES", "NO"].map((opt) => (
                      <label key={opt} className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="radio"
                          name="electricity"
                          value={opt}
                          checked={formData.electricity === opt}
                          onChange={handleInputChange}
                          className="accent-[#00b14f] w-4 h-4 cursor-pointer"
                        />
                        <span className="text-white text-[10px] font-bold uppercase tracking-widest group-hover:text-[#00b14f] transition-colors">
                          {opt === "YES" ? "Yes" : "No"}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <textarea name="message" value={formData.message} onChange={handleInputChange} placeholder="ADDITIONAL MESSAGE (OPTIONAL)" aria-label="Additional message (optional)" rows={2} className={`${upperFieldClass} resize-none`}></textarea>

                <div className="relative group">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept="image/*"
                    aria-label="Upload land photo (optional)"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="w-full bg-white/5 border border-dashed border-white/10 rounded-xl px-5 py-3.5 flex items-center justify-center gap-3 group-hover:border-[#00b14f] transition-all cursor-pointer">
                    <FiUpload className="text-[#00b14f] w-4 h-4 shrink-0" />
                    <span className="text-white/70 font-bold text-[10px] uppercase tracking-widest truncate">
                      {file ? file.name : "Upload Land Photo (Optional)"}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#00b14f] hover:bg-white hover:text-black text-white font-black py-5 rounded-xl transition-all duration-300 shadow-xl shadow-[#00b14f]/20 flex items-center justify-center gap-3 text-[11px] uppercase tracking-[0.2em] mt-4 disabled:opacity-50 cursor-pointer"
                >
                  <span>{loading ? "SUBMITTING..." : "Submit Inquiry"}</span>
                  <FiSend className="w-4 h-4" />
                </button>

                {/* Mobile Contact Info */}
                <div className="md:hidden grid grid-cols-2 gap-4 py-4 border-t border-white/5 mt-6">
                  <div className="flex items-center gap-2">
                    <FiPhone className="text-[#00b14f] w-3.5 h-3.5" />
                    <span className="text-white/40 text-[10px] font-bold">+91 98848 66993</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiMail className="text-[#00b14f] w-3.5 h-3.5" />
                    <span className="text-white/40 text-[10px] font-bold">enquiry@reluxelectric.com</span>
                  </div>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ZeroModal;
