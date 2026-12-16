"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiPhone, FiMail, FiMapPin, FiSend, FiUpload } from "react-icons/fi";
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
    message: ""
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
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
          message: ""
        });
        setFile(null);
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

  // Same look as the franchise enquiry modal (franchise/include/EnquiryModal.tsx): label above each field,
  // light placeholders, plain contact rows on the left. Fields, validation and the API call are unchanged.
  const fieldClass =
    "w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3.5 text-white text-[10px] font-bold focus:outline-none focus:border-[#00b14f] transition-all placeholder:text-white/10 tracking-widest";
  const selectClass =
    "w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3.5 text-white text-[10px] font-bold tracking-widest focus:outline-none focus:border-[#00b14f] appearance-none cursor-pointer";
  const labelClass = "block text-[9px] text-white/30 font-black tracking-widest pl-1";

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

          {/* Left Panel: Info - Hidden on Mobile */}
          <div className="hidden md:flex md:w-[35%] p-8 md:p-12 bg-linear-to-br from-[#0a1a10] to-[#050505] flex-col justify-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[#00b14f]/5 blur-[80px] rounded-full pointer-events-none" />

            <div className="relative z-10">
              <h2 id="zero-modal-title" className="text-3xl md:text-4xl font-black text-[#00b14f] tracking-tighter uppercase mb-6 leading-none">
                Location Partner <br />
                <span className="text-white">Enquiry</span>
              </h2>
              <p className="text-white/70 text-[16px] leading-relaxed mb-10 max-w-xs">
                The EV industry is expanding at an unprecedented rate. Secure your position as a{" "}
                <span className="text-[#00b14f] font-black">location partner</span>{" "}
                with Relux Electric&apos;s zero-investment model.
              </p>

              <div className="space-y-6">
                {[
                  { icon: FiPhone, val: "+91 98848 66993", href: "tel:+919884866993" },
                  { icon: FiMail, val: "enquiry@reluxelectric.com" },
                  { icon: FiMapPin, val: "Chennai, India" },
                ].map((item) => (
                  <div key={item.val} className="flex items-center gap-4 group">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[#00b14f] group-hover:bg-[#00b14f] group-hover:text-white transition-all border border-white/5">
                      <item.icon className="w-4 h-4" />
                    </div>
                    <span className="text-white/70 text-[11px] md:text-xs font-bold tracking-tight">
                      {item.href ? <a href={item.href}>{item.val}</a> : item.val}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel: Form Area */}
          <div className="w-full md:w-[65%] p-6 md:p-12 bg-black/50 overflow-y-auto">
            {/* Mobile Header */}
            <div className="md:hidden mb-8 pr-8">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-px bg-[#00b14f]" />
                <span className="text-[#00b14f] text-[8px] font-black uppercase tracking-[0.3em]">Enquiry</span>
              </div>
              <p className="text-2xl font-black text-white leading-tight uppercase tracking-tighter">
                Location <span className="text-[#00b14f]">Partner</span>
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
                <p className="text-white/50 text-xs max-w-xs leading-relaxed">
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
                  <div role="alert" className="p-4 rounded-xl text-center text-xs font-black tracking-widest bg-[#ea3323]/20 text-[#ea3323] border border-[#ea3323]/30">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="zero-fullName" className={labelClass}>Name</label>
                    <input id="zero-fullName" type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} required placeholder="Enter your name" className={fieldClass} />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="zero-email" className={labelClass}>Email</label>
                    <input id="zero-email" type="email" name="email" value={formData.email} onChange={handleInputChange} required placeholder="Enter your email" className={fieldClass} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="zero-phone" className={labelClass}>Phone</label>
                    <input id="zero-phone" type="tel" name="phone" value={formData.phone} onChange={handleInputChange} required placeholder="Enter phone number" className={fieldClass} />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="zero-address" className={labelClass}>Property Address</label>
                    <input id="zero-address" type="text" name="address" value={formData.address} onChange={handleInputChange} placeholder="Enter property address" className={fieldClass} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="zero-state" className={labelClass}>Select State</label>
                    <select id="zero-state" name="state" value={formData.state} onChange={handleInputChange} className={selectClass}>
                      <option className="bg-black text-white" value="SELECT STATE">Choose State</option>
                      {states.map((s) => (
                        <option key={s} className="bg-black text-white" value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="zero-city" className={labelClass}>Select City</label>
                    <select
                      id="zero-city"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      disabled={formData.state === "SELECT STATE"}
                      className={`${selectClass} disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      <option className="bg-black text-white" value="SELECT CITY">Choose City</option>
                      {currentCities.map((c) => (
                        <option key={c} className="bg-black text-white" value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="zero-landSize" className={labelClass}>Land Size</label>
                    <input id="zero-landSize" type="number" name="landSize" value={formData.landSize} onChange={handleInputChange} placeholder="Enter land size" className={fieldClass} />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="zero-landUnit" className={labelClass}>Unit</label>
                    <select id="zero-landUnit" name="landUnit" value={formData.landUnit} onChange={handleInputChange} className={selectClass}>
                      <option className="bg-black text-white" value="SQ.FT">Sq.ft</option>
                      <option className="bg-black text-white" value="ACRES">Acres</option>
                    </select>
                  </div>
                </div>

                <fieldset className="space-y-1.5">
                  <legend className={`${labelClass} mb-1.5`}>Electricity Connection</legend>
                  <div className="flex items-center gap-8 bg-white/5 border border-white/10 rounded-xl px-5 py-3.5">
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
                        <span className="text-white text-[10px] font-bold tracking-widest group-hover:text-[#00b14f] transition-colors">
                          {opt === "YES" ? "Yes" : "No"}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="space-y-1.5">
                  <label htmlFor="zero-message" className={labelClass}>Message</label>
                  <textarea id="zero-message" name="message" value={formData.message} onChange={handleInputChange} rows={2} placeholder="Your message..." className={`${fieldClass} resize-none`}></textarea>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="zero-landPhoto" className={labelClass}>Land Photo (Optional)</label>
                  <div className="relative group">
                    <input
                      id="zero-landPhoto"
                      type="file"
                      onChange={handleFileChange}
                      accept="image/*"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="w-full bg-white/5 border border-dashed border-white/10 rounded-xl px-5 py-3.5 flex items-center gap-3 group-hover:border-[#00b14f] transition-all">
                      <FiUpload className="text-[#00b14f] w-4 h-4 shrink-0" />
                      <span className={`text-[10px] font-bold tracking-widest truncate ${file ? "text-white" : "text-white/30"}`}>
                        {file ? file.name : "Upload a photo of the land"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Mobile Contact Info (Compact) */}
                <div className="md:hidden flex flex-wrap gap-4 py-4 border-t border-white/5 mt-4">
                  <div className="flex items-center gap-2">
                    <FiPhone className="text-[#00b14f] w-3 h-3" />
                    <a href="tel:+919884866993" className="text-white/40 text-[8px] font-bold">+91 98848 66993</a>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiMail className="text-[#00b14f] w-3 h-3" />
                    <span className="text-white/40 text-[8px] font-bold">enquiry@reluxelectric.com</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#00b14f] hover:bg-white hover:text-black text-white font-black py-5 rounded-xl transition-all duration-300 shadow-xl shadow-[#00b14f]/20 flex items-center justify-center gap-3 text-[11px] tracking-[0.2em] mt-4 disabled:opacity-50 cursor-pointer"
                >
                  <span>{loading ? "Submitting..." : "Submit"}</span>
                  <FiSend className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ZeroModal;
