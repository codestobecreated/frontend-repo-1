import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { jsonLdHtml } from "@/app/ui/seo";
import { stationPath, type GeoStation } from "@/app/ui/geo";

// Server-rendered building blocks for the SEO landing pages, styled after /business/caas and /business/service
// (black hero, white content bands, #00b14f accents) so the new pages read as part of the same site.

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(data) }} />;
}

export function LandingHero({
  eyebrow,
  title,
  highlight,
  intro,
  image = "/images/relux-electric-tamilnadu-banner.webp",
  crumbs,
  cta,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  intro: string;
  image?: string;
  crumbs: { name: string; href: string }[];
  cta?: { label: string; href: string };
}) {
  return (
    <section className="relative w-full min-h-[340px] md:min-h-[440px] flex items-center overflow-hidden border-b border-white/10">
      <Image src={image} alt={`${title} ${highlight ?? ""}`.trim()} fill priority className="object-cover" sizes="100vw" />
      <div className="absolute inset-0 bg-black/85" />
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-14 w-full">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-white/50 mb-6">
          {crumbs.map((c, i) => (
            <span key={c.href} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden>›</span>}
              {i < crumbs.length - 1 ? (
                <Link href={c.href} className="hover:text-[#00b14f] transition-colors">{c.name}</Link>
              ) : (
                <span className="text-[#00b14f] font-semibold">{c.name}</span>
              )}
            </span>
          ))}
        </nav>
        <p className="text-[#00b14f] text-xs md:text-sm font-black uppercase tracking-[0.2em] mb-3">{eyebrow}</p>
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08] max-w-4xl">
          {title} {highlight && <span className="text-[#00b14f]">{highlight}</span>}
        </h1>
        <p className="text-white/75 text-sm md:text-lg leading-relaxed max-w-3xl mt-5 font-medium">{intro}</p>
        {cta && (
          <Link
            href={cta.href}
            className="inline-flex items-center gap-2 mt-8 px-6 py-3 bg-[#00b14f] hover:bg-[#00963f] text-white rounded-xl font-bold text-sm transition-colors"
          >
            {cta.label} <span aria-hidden>→</span>
          </Link>
        )}
      </div>
    </section>
  );
}

export function Band({
  id,
  tone = "light",
  title,
  lead,
  children,
}: {
  id?: string;
  tone?: "light" | "dark";
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  const dark = tone === "dark";
  return (
    <section id={id} className={`py-16 md:py-24 ${dark ? "bg-black text-white border-b border-white/10" : "bg-white text-black"}`}>
      <div className="max-w-6xl mx-auto px-6">
        <h2 className={`text-3xl md:text-5xl font-black tracking-tight leading-[1.1] max-w-4xl ${dark ? "text-white" : "text-black"}`}>{title}</h2>
        {lead && <p className={`mt-4 text-sm md:text-lg leading-relaxed max-w-3xl font-medium ${dark ? "text-white/70" : "text-zinc-700"}`}>{lead}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

export function StatRow({ stats }: { stats: { value: string; label: string }[] }) {
  return (
    <div className={`grid grid-cols-2 gap-4 ${stats.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4"}`}>
      {stats.map((s) => (
        <div key={s.label} className="bg-[#bbf2c8] rounded-3xl p-5 md:p-6">
          <p className="text-2xl md:text-4xl font-black text-black">{s.value}</p>
          <p className="text-xs md:text-sm font-bold text-zinc-800 mt-1">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

export function StationGrid({ items }: { items: { station: GeoStation; note?: string }[] }) {
  return (
    <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {items.map(({ station: s, note }) => (
        <li key={s.id}>
          <Link
            href={stationPath(s)}
            className="block h-full bg-[#1a1c23] border border-white/10 hover:border-[#00b14f]/50 rounded-3xl p-6 transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-black text-white leading-tight">{s.name}</h3>
              {note && <span className="shrink-0 text-[11px] font-bold text-[#00b14f] bg-[#00b14f]/10 px-2 py-1 rounded-full">{note}</span>}
            </div>
            <p className="text-white/55 text-sm mt-2 leading-relaxed">{s.address || `${s.city}${s.state ? `, ${s.state}` : ""}`}</p>
            <p className="text-white/80 text-xs font-bold mt-4 flex flex-wrap gap-x-3 gap-y-1">
              {s.charger_connector && <span>{s.charger_count ? `${s.charger_count} × ` : ""}{s.charger_connector}</span>}
              {s.charger_power && <span>{s.charger_power}</span>}
              <span>{s.operating_hours || "24 x 7 Open"}</span>
              {s.pricing_text && <span>{s.pricing_text}</span>}
            </p>
            <span className="inline-block mt-4 text-[#00b14f] text-xs font-black">Station details & directions →</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Cards({ items, tone = "light" }: { items: { title: string; text: string }[]; tone?: "light" | "dark" }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {items.map((c) => (
        <div
          key={c.title}
          className={tone === "dark" ? "bg-[#1a1c23] border border-white/10 rounded-3xl p-6" : "bg-[#d2f8db] rounded-3xl p-6"}
        >
          <h3 className={`text-lg font-black leading-tight ${tone === "dark" ? "text-white" : "text-black"}`}>{c.title}</h3>
          <p className={`text-sm leading-relaxed mt-3 font-medium ${tone === "dark" ? "text-white/70" : "text-zinc-800"}`}>{c.text}</p>
        </div>
      ))}
    </div>
  );
}

// Pass no `head` for a two-column key/value table without a heading row.
export function Table({ head, rows }: { head?: string[]; rows: (string | ReactNode)[][] }) {
  return (
    <div className="overflow-x-auto rounded-3xl border border-black/10">
      <table className="w-full text-left text-sm">
        {head && head.length > 0 && (
          <thead className="bg-black text-white">
            <tr>{head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-black whitespace-nowrap">{h}</th>)}</tr>
          </thead>
        )}
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={i % 2 ? "bg-zinc-50" : "bg-white"}>
              {r.map((cell, j) => (
                <td key={j} className={`px-4 py-3 align-top ${j === 0 ? "font-bold text-black" : "text-zinc-700"}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// FAQs are plain <details>: the question and answer text are in the static HTML, so FAQPage schema matches the page.
export function Faq({ faqs, tone = "light" }: { faqs: { q: string; a: string }[]; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <div className="space-y-3 max-w-4xl">
      {faqs.map((f, i) => (
        <details
          key={f.q}
          open={i === 0}
          className={`group rounded-2xl border p-5 ${dark ? "bg-[#1a1c23] border-white/10" : "bg-zinc-50 border-black/10"}`}
        >
          <summary className={`cursor-pointer list-none flex justify-between gap-4 font-black ${dark ? "text-white" : "text-black"}`}>
            <span>{f.q}</span>
            <span className="text-[#00b14f] group-open:rotate-45 transition-transform" aria-hidden>+</span>
          </summary>
          <p className={`mt-3 text-sm md:text-base leading-relaxed ${dark ? "text-white/70" : "text-zinc-700"}`}>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function LinkList({ links }: { links: { href: string; label: string; text?: string }[] }) {
  return (
    <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {links.map((l) => (
        <li key={l.href}>
          <Link href={l.href} className="block h-full rounded-2xl border border-black/10 hover:border-[#00b14f] p-5 transition-colors">
            <span className="font-black text-black">{l.label} →</span>
            {l.text && <span className="block text-sm text-zinc-600 mt-2">{l.text}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function CtaBand({ title, text, primary, secondary, more = [] }: { title: string; text?: string; primary: { label: string; href: string }; secondary?: { label: string; href: string }; more?: { label: string; href: string }[] }) {
  return (
    <section className="bg-[#00b14f] text-white py-14 md:py-20">
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl md:text-4xl font-black tracking-tight">{title}</h2>
          {text && <p className="mt-3 text-white/90 font-medium">{text}</p>}
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={primary.href} className="px-6 py-3 bg-black text-white rounded-xl font-bold text-sm hover:bg-zinc-900">{primary.label}</Link>
          {secondary && (
            <a href={secondary.href} className="px-6 py-3 bg-white text-black rounded-xl font-bold text-sm hover:bg-zinc-100">{secondary.label}</a>
          )}
          {more.map((m) => (
            <a key={m.href} href={m.href} className="px-6 py-3 bg-white text-black rounded-xl font-bold text-sm hover:bg-zinc-100">{m.label}</a>
          ))}
        </div>
      </div>
    </section>
  );
}

export const CONTACT_PHONE = "+91-9884866993";
