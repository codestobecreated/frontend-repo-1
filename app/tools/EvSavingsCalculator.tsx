"use client";

import { useState } from "react";
import { RELUX_TARIFF_PER_KWH } from "@/app/ui/evModels";

// Defaults are editable; the petrol price is the Chennai rate published on 15 Oct 2026 (₹107.76/L).
export const DEFAULTS = { kmPerDay: 40, petrolPrice: 107.76, petrolKmpl: 15, evKmPerKwh: 7, homeTariff: 8, publicShare: 30 };

const field = "w-full bg-[#1a1c23] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#00b14f]";
const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export default function EvSavingsCalculator() {
  const [v, setV] = useState(DEFAULTS);
  const set = (k: keyof typeof DEFAULTS) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: Number(e.target.value) || 0 });

  const kmMonth = v.kmPerDay * 30;
  const petrolPerKm = v.petrolKmpl ? v.petrolPrice / v.petrolKmpl : 0;
  const share = Math.min(100, Math.max(0, v.publicShare)) / 100;
  const evTariff = share * RELUX_TARIFF_PER_KWH + (1 - share) * v.homeTariff;
  const evPerKm = v.evKmPerKwh ? evTariff / v.evKmPerKwh : 0;
  const petrolMonth = petrolPerKm * kmMonth;
  const evMonth = evPerKm * kmMonth;

  const inputs: { k: keyof typeof DEFAULTS; label: string; step?: number }[] = [
    { k: "kmPerDay", label: "Kilometres per day" },
    { k: "petrolPrice", label: "Petrol price (₹/litre)", step: 0.01 },
    { k: "petrolKmpl", label: "Petrol car mileage (km/litre)" },
    { k: "evKmPerKwh", label: "EV efficiency (km/kWh)", step: 0.1 },
    { k: "homeTariff", label: "Home electricity (₹/kWh)", step: 0.1 },
    { k: "publicShare", label: "Share of fast charging (%)" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-black rounded-3xl p-6 border border-white/10" onSubmit={(e) => e.preventDefault()}>
        {inputs.map((i) => (
          <label key={i.k} className="block">
            <span className="text-xs font-bold text-white/60">{i.label}</span>
            <input type="number" min={0} step={i.step ?? 1} className={`${field} mt-2`} value={v[i.k]} onChange={set(i.k)} />
          </label>
        ))}
        <p className="sm:col-span-2 text-xs text-white/50">
          Fast charging is priced at Relux&apos;s indicative ₹{RELUX_TARIFF_PER_KWH}/kWh; the rest is assumed to be home charging.
        </p>
      </form>

      <div className="bg-[#00b14f] rounded-3xl p-6 text-white" aria-live="polite">
        <p className="text-sm font-bold uppercase tracking-widest text-white/80">You save about</p>
        <p className="text-5xl md:text-6xl font-black mt-2">{rupees((petrolMonth - evMonth) * 12)}<span className="text-xl font-bold"> / year</span></p>
        <dl className="grid grid-cols-2 gap-4 mt-6 text-sm">
          <div><dt className="text-white/80">Petrol cost per km</dt><dd className="text-xl font-black">₹{petrolPerKm.toFixed(2)}</dd></div>
          <div><dt className="text-white/80">EV cost per km</dt><dd className="text-xl font-black">₹{evPerKm.toFixed(2)}</dd></div>
          <div><dt className="text-white/80">Petrol per month</dt><dd className="text-xl font-black">{rupees(petrolMonth)}</dd></div>
          <div><dt className="text-white/80">EV per month</dt><dd className="text-xl font-black">{rupees(evMonth)}</dd></div>
        </dl>
        <p className="text-xs text-white/80 mt-4">Energy cost only — excludes maintenance, insurance and purchase price.</p>
      </div>
    </div>
  );
}
