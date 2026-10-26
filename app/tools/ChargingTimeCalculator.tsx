"use client";

import { useMemo, useState } from "react";
import { EV_MODELS, RELUX_TARIFF_PER_KWH } from "@/app/ui/evModels";

const CHARGERS = [
  { kw: 3.3, label: "3.3 kW AC" },
  { kw: 7.4, label: "7.4 kW AC" },
  { kw: 22, label: "22 kW AC" },
  { kw: 30, label: "30 kW DC" },
  { kw: 60, label: "60 kW DC" },
  { kw: 120, label: "120 kW DC" },
  { kw: 240, label: "240 kW DC" },
];

const options = EV_MODELS.flatMap((m) =>
  m.variants.map((v) => ({ id: `${m.slug}|${v.name}`, label: `${m.brand} ${m.model} — ${v.name}`, v }))
);

const field = "w-full bg-[#1a1c23] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#00b14f]";

// Same model as the car pages: the car draws ~80% of min(charger, car peak) up to 80% SoC, about half that
// above 80% (taper). AC is limited by the car's on-board charger.
export function chargeMinutes(batteryKwh: number, maxDcKw: number | null, acKw: number | null, chargerKw: number, from: number, to: number) {
  const ac = chargerKw <= 22;
  const peak = ac ? Math.min(chargerKw, acKw ?? 7.2) : Math.min(chargerKw, maxDcKw ?? chargerKw);
  const fast = ac ? peak * 0.9 : peak * 0.8;
  const slow = ac ? peak * 0.9 : peak * 0.4;
  const toFastEnd = Math.max(0, Math.min(to, 80) - from);
  const aboveFast = Math.max(0, to - Math.max(from, 80));
  const minutes = ((batteryKwh * toFastEnd) / 100 / fast + (batteryKwh * aboveFast) / 100 / slow) * 60;
  return Math.round(minutes);
}

export default function ChargingTimeCalculator() {
  const [carId, setCarId] = useState(options[0].id);
  const [custom, setCustom] = useState({ battery: 40, maxDc: 60 });
  const [chargerKw, setChargerKw] = useState(60);
  const [from, setFrom] = useState(20);
  const [to, setTo] = useState(80);

  const car = options.find((o) => o.id === carId);
  const battery = car ? car.v.batteryKwh : custom.battery;
  const maxDc = car ? car.v.maxDcKw : custom.maxDc;
  const acKw = car ? car.v.acKw : 7.2;

  const result = useMemo(() => {
    const lo = Math.min(from, to);
    const hi = Math.max(from, to);
    const kwh = (battery * (hi - lo)) / 100;
    return { minutes: chargeMinutes(battery, maxDc, acKw, chargerKw, lo, hi), kwh, cost: kwh * RELUX_TARIFF_PER_KWH };
  }, [battery, maxDc, acKw, chargerKw, from, to]);

  const hours = Math.floor(result.minutes / 60);
  const mins = result.minutes % 60;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form className="space-y-4 bg-black rounded-3xl p-6 border border-white/10" onSubmit={(e) => e.preventDefault()}>
        <label className="block">
          <span className="text-xs font-bold text-white/60 uppercase tracking-wider">Your car</span>
          <select className={`${field} mt-2`} value={carId} onChange={(e) => setCarId(e.target.value)}>
            {options.map((o) => (
              <option key={o.id} value={o.id}>{o.label}</option>
            ))}
            <option value="custom">Other car (enter battery size)</option>
          </select>
        </label>
        {!car && (
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-bold text-white/60">Battery (kWh)</span>
              <input type="number" min={10} max={150} className={`${field} mt-2`} value={custom.battery} onChange={(e) => setCustom({ ...custom, battery: Number(e.target.value) || 0 })} />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-white/60">Max DC power (kW)</span>
              <input type="number" min={10} max={350} className={`${field} mt-2`} value={custom.maxDc} onChange={(e) => setCustom({ ...custom, maxDc: Number(e.target.value) || 0 })} />
            </label>
          </div>
        )}
        <label className="block">
          <span className="text-xs font-bold text-white/60 uppercase tracking-wider">Charger</span>
          <select className={`${field} mt-2`} value={chargerKw} onChange={(e) => setChargerKw(Number(e.target.value))}>
            {CHARGERS.map((c) => (
              <option key={c.kw} value={c.kw}>{c.label}</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs font-bold text-white/60">From (%)</span>
            <input type="number" min={0} max={100} className={`${field} mt-2`} value={from} onChange={(e) => setFrom(Math.max(0, Math.min(100, Number(e.target.value) || 0)))} />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-white/60">To (%)</span>
            <input type="number" min={0} max={100} className={`${field} mt-2`} value={to} onChange={(e) => setTo(Math.max(0, Math.min(100, Number(e.target.value) || 0)))} />
          </label>
        </div>
      </form>

      <div className="bg-[#00b14f] rounded-3xl p-6 text-white flex flex-col justify-center" aria-live="polite">
        <p className="text-sm font-bold uppercase tracking-widest text-white/80">Estimated charging time</p>
        <p className="text-5xl md:text-6xl font-black mt-2">
          {hours > 0 ? `${hours} h ${mins} min` : `${mins} min`}
        </p>
        <p className="mt-4 font-bold">{result.kwh.toFixed(1)} kWh added · about ₹{Math.round(result.cost).toLocaleString("en-IN")} at ₹{RELUX_TARIFF_PER_KWH}/kWh</p>
        <p className="text-xs text-white/80 mt-4">
          Estimate only. Real times depend on battery temperature, state of charge and the car&apos;s charging curve; check the manufacturer&apos;s figure on the car&apos;s page.
        </p>
      </div>
    </div>
  );
}
