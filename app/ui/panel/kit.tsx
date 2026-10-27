"use client";

/**
 * Shared look & feel for the Founder / Admin (manager) / Agent panels:
 * login screen, sticky top bar, stat cards, status chips, toasts and the lead drawer.
 */
import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Save,
  X,
} from "lucide-react";
import { panelFetch, PanelAuthError } from "./api";
import { LeadHistory } from "./History";
import { LeadNotes, LeadNotesHandle } from "./Notes";

// ─── Accent colours per panel (full class names so Tailwind keeps them) ───────

export type Accent = "purple" | "emerald" | "blue";

export const ACCENT: Record<Accent, {
  solid: string; soft: string; text: string; ring: string; iconBox: string; tabActive: string; dot: string;
}> = {
  purple: {
    solid: "bg-purple-600 hover:bg-purple-700 text-white",
    soft: "bg-purple-50 text-purple-700 border-purple-200",
    text: "text-purple-700",
    ring: "focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10",
    iconBox: "bg-purple-600 text-white",
    tabActive: "bg-white text-purple-700 shadow-sm ring-1 ring-slate-200",
    dot: "bg-purple-500",
  },
  emerald: {
    solid: "bg-emerald-600 hover:bg-emerald-700 text-white",
    soft: "bg-emerald-50 text-emerald-700 border-emerald-200",
    text: "text-emerald-700",
    ring: "focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10",
    iconBox: "bg-emerald-600 text-white",
    tabActive: "bg-white text-emerald-700 shadow-sm ring-1 ring-slate-200",
    dot: "bg-emerald-500",
  },
  blue: {
    solid: "bg-blue-600 hover:bg-blue-700 text-white",
    soft: "bg-blue-50 text-blue-700 border-blue-200",
    text: "text-blue-700",
    ring: "focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10",
    iconBox: "bg-blue-600 text-white",
    tabActive: "bg-white text-blue-700 shadow-sm ring-1 ring-slate-200",
    dot: "bg-blue-500",
  },
};

export const inputBase =
  "w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition";

// ─── Lead status ────────────────────────────────────────────────────────────

export type LeadStatus = "new" | "in_progress" | "responded" | "called_closed";

export const STATUS_META: Record<LeadStatus, { label: string; badge: string; dot: string; help: string }> = {
  new: { label: "New", badge: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500", help: "Not contacted yet" },
  in_progress: { label: "In progress", badge: "bg-blue-50 text-blue-700 ring-blue-200", dot: "bg-blue-500", help: "Talking to the client" },
  responded: { label: "Responded", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500", help: "Details shared" },
  called_closed: { label: "Closed", badge: "bg-violet-50 text-violet-700 ring-violet-200", dot: "bg-violet-500", help: "Call done & closed" },
};
export const STATUS_ORDER: LeadStatus[] = ["new", "in_progress", "responded", "called_closed"];

export function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_META[status as LeadStatus] || STATUS_META.new;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ring-1 ring-inset whitespace-nowrap ${meta.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

/** Pill filters "All / New / In progress / Responded / Closed" with counts. */
export function StatusChips({
  value,
  onChange,
  counts,
}: {
  value: string;
  onChange: (v: string) => void;
  counts: Record<string, number>;
}) {
  const items = [{ key: "all", label: "All", dot: "bg-slate-400" }, ...STATUS_ORDER.map((s) => ({ key: s, label: STATUS_META[s].label, dot: STATUS_META[s].dot }))];
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((it) => {
        const active = value === it.key;
        return (
          <button
            key={it.key}
            type="button"
            onClick={() => onChange(it.key)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border transition ${
              active ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${it.dot}`} />
            {it.label}
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}>
              {counts[it.key] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Segmented control, e.g. Franchise / Zero investment / Contact. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  accent,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; icon?: React.ElementType; count?: number }[];
  accent: Accent;
}) {
  return (
    <div className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-2xl">
      {options.map((o) => {
        const Icon = o.icon;
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
              active ? ACCENT[accent].tabActive : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {Icon && <Icon className="w-4 h-4" />}
            {o.label}
            {o.count !== undefined && (
              <span className={`px-1.5 py-0.5 rounded-md text-[11px] ${active ? ACCENT[accent].soft + " border" : "bg-white text-slate-500"}`}>{o.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ─── Cards & states ─────────────────────────────────────────────────────────

const TONES = {
  slate: "text-slate-900",
  amber: "text-amber-600",
  blue: "text-blue-600",
  emerald: "text-emerald-600",
  violet: "text-violet-600",
  rose: "text-rose-600",
  purple: "text-purple-600",
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "slate",
  active,
  onClick,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ElementType;
  tone?: keyof typeof TONES;
  active?: boolean;
  onClick?: () => void;
}) {
  const Comp: any = onClick ? "button" : "div";
  return (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`text-left bg-white rounded-2xl border p-4 sm:p-5 transition ${
        active ? "border-slate-900 ring-2 ring-slate-900/5" : "border-slate-200"
      } ${onClick ? "hover:border-slate-300 hover:shadow-sm cursor-pointer" : ""}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500">{label}</span>
        {Icon && <Icon className={`w-4 h-4 ${TONES[tone]}`} />}
      </div>
      <div className={`mt-2 text-2xl sm:text-3xl font-bold tracking-tight ${TONES[tone]}`}>{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </Comp>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`bg-white rounded-2xl border border-slate-200 ${className}`}>{children}</div>;
}

export function EmptyState({ icon: Icon = Info, title, text }: { icon?: React.ElementType; title: string; text?: string }) {
  return (
    <div className="py-14 px-6 text-center">
      <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
        <Icon className="w-6 h-6" />
      </div>
      <p className="mt-3 text-sm font-semibold text-slate-800">{title}</p>
      {text && <p className="mt-1 text-xs text-slate-500">{text}</p>}
    </div>
  );
}

export function timeAgo(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "";
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr${h > 1 ? "s" : ""} ago`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days} day${days > 1 ? "s" : ""} ago`;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  return isNaN(d.getTime()) ? "—" : d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function whatsappLink(phone?: string | null) {
  const digits = (phone || "").replace(/\D/g, "").replace(/^0+/, "");
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;
}

export function initials(name?: string | null) {
  return (name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

// ─── Toasts ─────────────────────────────────────────────────────────────────

export interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const notify = (message: string, type: Toast["type"] = "success") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4500);
  };
  return { toasts, notify };
}

export function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2 max-w-sm" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="flex items-start gap-3 bg-white border border-slate-200 shadow-lg shadow-slate-200/60 rounded-xl px-4 py-3 text-sm text-slate-800">
          {t.type === "success" && <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" />}
          {t.type === "error" && <AlertCircle className="w-4 h-4 mt-0.5 text-rose-600 shrink-0" />}
          {t.type === "info" && <Info className="w-4 h-4 mt-0.5 text-blue-600 shrink-0" />}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Login screen ───────────────────────────────────────────────────────────

export function LoginScreen({
  accent,
  icon: Icon,
  title,
  subtitle,
  usernameLabel,
  username,
  setUsername,
  password,
  setPassword,
  loading,
  error,
  hint,
  onSubmit,
  passwordOnly = false,
}: {
  accent: Accent;
  icon: React.ElementType;
  title: string;
  subtitle: string;
  usernameLabel?: string;
  username?: string;
  setUsername?: (v: string) => void;
  /** Founder panel: no username box, just the password */
  passwordOnly?: boolean;
  password: string;
  setPassword: (v: string) => void;
  loading: boolean;
  error: string;
  hint?: string;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const [show, setShow] = useState(false);
  const a = ACCENT[accent];
  return (
    <div className="-mt-24 min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className={`w-12 h-12 mx-auto rounded-2xl flex items-center justify-center shadow-sm ${a.iconBox}`}>
            <Icon className="w-6 h-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
        <form onSubmit={onSubmit} className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
          {!passwordOnly && (
            <div>
              <label htmlFor="panel-username" className="block text-xs font-semibold text-slate-700 mb-1.5">{usernameLabel}</label>
              <input id="panel-username" autoComplete="username" value={username} onChange={(e) => setUsername?.(e.target.value)} placeholder="Enter your username" className={`${inputBase} ${a.ring}`} />
            </div>
          )}
          <div>
            <label htmlFor="panel-password" className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
            <div className="relative">
              <input
                id="panel-password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                autoFocus={passwordOnly}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={passwordOnly ? "Enter founder password" : "Enter your password"}
                className={`${inputBase} pr-11 ${a.ring}`}
              />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700" aria-label={show ? "Hide password" : "Show password"}>
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2.5 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-px" />
              <span>{error}</span>
            </div>
          )}
          <button type="submit" disabled={loading} className={`w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60 ${a.solid}`}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
        {hint && <p className="mt-4 text-center text-xs text-slate-500">{hint}</p>}
      </div>
    </div>
  );
}

// ─── App shell (sticky top bar) ─────────────────────────────────────────────

export function PanelShell({
  accent,
  icon: Icon,
  title,
  userName,
  roleLabel,
  meta,
  actions,
  onRefresh,
  refreshing,
  onLogout,
  children,
}: {
  accent: Accent;
  icon: React.ElementType;
  title: string;
  userName: string;
  roleLabel: string;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  onRefresh?: () => void;
  refreshing?: boolean;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const a = ACCENT[accent];
  return (
    <div className="-mt-24 min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${a.iconBox}`}>
              <Icon className="w-5 h-5" />
            </div>
            {/* md:shrink-0 keeps the panel name whole next to the zone pill; phones still truncate */}
            <div className="min-w-0 md:shrink-0">
              <p className="text-sm font-bold text-slate-900 leading-tight truncate">{title}</p>
              <p className="text-[11px] text-slate-500 leading-tight truncate">Relux Electric</p>
            </div>
            {meta && <div className="hidden md:flex items-center gap-2 ml-3 pl-3 border-l border-slate-200">{meta}</div>}
          </div>
          <div className="flex items-center gap-2">
            {actions}
            {onRefresh && (
              <button type="button" onClick={onRefresh} className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50" title="Refresh" aria-label="Refresh">
                <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              </button>
            )}
            <div className="hidden sm:flex items-center gap-2 pl-2 ml-1 border-l border-slate-200">
              <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${a.soft} border`}>{initials(userName)}</span>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-slate-900 max-w-[140px] truncate">{userName}</p>
                <p className="text-[11px] text-slate-500">{roleLabel}</p>
              </div>
            </div>
            <button type="button" onClick={onLogout} className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200" title="Log out" aria-label="Log out">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
        {meta && <div className="md:hidden px-4 pb-2 flex flex-wrap items-center gap-2">{meta}</div>}
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">{children}</main>
    </div>
  );
}

// ─── Lead drawer: details, quick contact, assign, status, note, history ──────

export type LeadType = "franchise" | "zero_investment" | "contact";

export const LEAD_TYPE_LABEL: Record<LeadType, string> = {
  franchise: "Franchise",
  zero_investment: "Zero Investment",
  contact: "Contact",
};

export function leadEndpoint(t: LeadType) {
  return t === "zero_investment" ? "zero-investment" : t;
}

export function LeadDrawer({
  lead,
  leadType,
  accent,
  token,
  apiBase,
  assignees,
  onClose,
  onSaved,
  onAuthError,
  notify,
}: {
  lead: any | null;
  leadType: LeadType;
  accent: Accent;
  token: string;
  /** "/api/admin" (founder/manager) or "/api/agent" */
  apiBase: string;
  /** People this user can assign to; omit for agents (no assigning). */
  assignees?: { username: string; full_name: string }[];
  onClose: () => void;
  onSaved: (updated: any) => void;
  onAuthError: (err: PanelAuthError) => void;
  notify: (m: string, t?: "success" | "error" | "info") => void;
}) {
  const [status, setStatus] = useState<string>("new");
  const [assignee, setAssignee] = useState("");
  const [notesVersion, setNotesVersion] = useState(0);
  const [notePending, setNotePending] = useState(false);
  const notesRef = useRef<LeadNotesHandle>(null);
  const [saving, setSaving] = useState(false);
  const a = ACCENT[accent];

  useEffect(() => {
    if (!lead) return;
    setStatus(lead.status || "new");
    setAssignee(lead.assigned_to || "");
  }, [lead]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && lead && !saving && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lead, saving, onClose]);

  if (!lead) return null;
  const name = lead.full_name || lead.name || "Lead";
  const leadDirty = status !== lead.status || (assignees && assignee !== (lead.assigned_to || ""));
  const dirty = leadDirty || notePending;

  const save = async () => {
    setSaving(true);
    try {
      // A typed note / reminder is saved too, so nothing is lost by pressing this button
      if (notePending && !(await notesRef.current?.savePending())) return;
      if (!leadDirty) return;
      const body: any = { status };
      if (assignees) body.assigned_to = assignee;
      const updated = await panelFetch(`${apiBase}/${leadEndpoint(leadType)}/${lead.id}/`, token, { method: "PATCH", body });
      notify("Saved — added to the lead history.", "success");
      onSaved(updated);
    } catch (err: any) {
      if (err instanceof PanelAuthError) onAuthError(err);
      else notify(err?.message || "Could not save.", "error");
    } finally {
      setSaving(false);
    }
  };

  const details: [string, React.ReactNode][] = [];
  if (leadType === "franchise") {
    details.push(["Franchise model", lead.franchise_model || "—"], ["Investment", lead.investment_capacity || "—"], ["Profile", lead.business_profile || "—"]);
  } else if (leadType === "zero_investment") {
    details.push(
      ["Land size", lead.land_size ? `${lead.land_size} ${lead.land_unit || ""}` : "—"],
      ["Electricity", lead.electricity_connection || "—"],
      ["Address", lead.address || lead.location_offered || "—"]
    );
  } else {
    details.push(["Subject", lead.subject || "—"]);
  }
  details.push(["Received", formatDateTime(lead.created_at)]);
  if (lead.assigned_at) details.push(["Assigned", formatDateTime(lead.assigned_at)]);

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label={`Lead ${name}`}>
      <div className="absolute inset-0 bg-slate-900/30" onClick={() => !saving && onClose()} />
      <aside className="absolute right-0 top-0 h-full w-full max-w-lg bg-white shadow-2xl flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 border ${a.soft}`}>{initials(name)}</span>
            <div className="min-w-0">
              <p className="text-base font-bold text-slate-900 truncate">{name}</p>
              <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                <Building2 className="w-3.5 h-3.5" /> {LEAD_TYPE_LABEL[leadType]} lead • <MapPin className="w-3.5 h-3.5" /> {[lead.city, lead.state].filter(Boolean).join(", ") || "—"}
              </p>
              <div className="mt-1.5"><StatusBadge status={lead.status} /></div>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl text-slate-500 hover:bg-slate-100" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div className="grid grid-cols-3 gap-2">
            <a href={`tel:${lead.phone}`} className="flex flex-col items-center gap-1 py-3 rounded-xl border border-slate-200 hover:bg-emerald-50 hover:border-emerald-200 text-emerald-700 text-xs font-semibold">
              <Phone className="w-4 h-4" /> Call
            </a>
            <a href={whatsappLink(lead.phone)} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 py-3 rounded-xl border border-slate-200 hover:bg-green-50 hover:border-green-200 text-green-700 text-xs font-semibold">
              <MessageCircle className="w-4 h-4" /> WhatsApp
            </a>
            <a href={`mailto:${lead.email}`} className="flex flex-col items-center gap-1 py-3 rounded-xl border border-slate-200 hover:bg-blue-50 hover:border-blue-200 text-blue-700 text-xs font-semibold">
              <Mail className="w-4 h-4" /> Email
            </a>
          </div>

          <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 text-sm">
            <div className="flex justify-between gap-4 px-4 py-2.5"><span className="text-slate-500">Phone</span><span className="font-medium text-slate-900">{lead.phone || "—"}</span></div>
            <div className="flex justify-between gap-4 px-4 py-2.5"><span className="text-slate-500">Email</span><span className="font-medium text-slate-900 truncate">{lead.email || "—"}</span></div>
            {details.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-4 py-2.5"><span className="text-slate-500 shrink-0">{k}</span><span className="font-medium text-slate-900 text-right">{v}</span></div>
            ))}
          </div>

          {lead.message && (
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1.5">Message from client</p>
              <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3 whitespace-pre-wrap">{lead.message}</p>
            </div>
          )}

          <div className="space-y-4 rounded-2xl border border-slate-200 p-4">
            <p className="text-sm font-bold text-slate-900">Update this lead</p>
            {assignees && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Assigned to</label>
                <select value={assignee} onChange={(e) => setAssignee(e.target.value)} className={`${inputBase} ${a.ring}`}>
                  <option value="">Unassigned</option>
                  {lead.assigned_to && !assignees.some((p) => p.username === lead.assigned_to) && (
                    <option value={lead.assigned_to}>{lead.assigned_to} (current)</option>
                  )}
                  {assignees.map((p) => (
                    <option key={p.username} value={p.username}>{p.full_name} (@{p.username})</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Status</label>
              <div className="grid grid-cols-2 gap-2">
                {STATUS_ORDER.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    className={`text-left px-3 py-2.5 rounded-xl border transition ${status === s ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 hover:border-slate-300"}`}
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold">
                      <span className={`w-2 h-2 rounded-full ${STATUS_META[s].dot}`} /> {STATUS_META[s].label}
                    </span>
                    <span className={`block text-[11px] mt-0.5 ${status === s ? "text-white/70" : "text-slate-500"}`}>{STATUS_META[s].help}</span>
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-slate-500">“Save changes” saves the status, assignment and any note you typed.</p>
          </div>

          <LeadNotes
            ref={notesRef}
            onPendingChange={setNotePending}
            token={token}
            leadType={leadType}
            leadId={lead.id}
            onAuthError={onAuthError}
            notify={notify}
            onChanged={(latest) => {
              setNotesVersion((v) => v + 1);
              if (latest !== undefined) onSaved({ ...lead, response_note: latest });
            }}
          />

          <LeadHistory token={token} leadType={leadType} leadId={lead.id} refreshKey={`${lead.status}|${lead.assigned_to}|${lead.response_note}|${notesVersion}`} onAuthError={onAuthError} />
        </div>

        <div className="px-5 py-4 border-t border-slate-200 flex items-center justify-end gap-2 bg-white">
          <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Close
          </button>
          <button type="button" onClick={save} disabled={saving || !dirty} className={`px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 disabled:opacity-50 ${a.solid}`}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save changes
          </button>
        </div>
      </aside>
    </div>
  );
}
