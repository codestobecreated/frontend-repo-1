"use client";

/**
 * Report screen shared by the Founder, Manager and Agent panels:
 * state → city breakdown (assigned / in progress / closed), team performance, daily trend,
 * and — for the Founder only — managers, stale leads, overdue follow-ups and today's activity.
 */
import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlarmClock,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  Hourglass,
  Inbox,
  Loader2,
  LogIn,
  MapPin,
  RefreshCw,
  Search,
  ShieldAlert,
  Timer,
  UserCheck,
  UserX,
  Users,
  Zap,
} from "lucide-react";
import { panelFetch, PanelAuthError } from "./api";
import { Accent, ACCENT, Card, EmptyState, StatCard } from "./kit";

type Counts = {
  total: number; assigned: number; unassigned: number; new: number; in_progress: number; responded: number; called_closed: number;
  closed_pct: number; done_pct: number; assigned_pct: number;
};
type CityRow = Counts & { city: string };
type StateRow = Counts & { state: string; zone: string; zone_name: string; cities: CityRow[] };
type PersonRow = Counts & {
  username: string; full_name: string; role: string; manager: string | null; status: string;
  overdue_follow_ups: number; avg_response_hours: number | null;
};
type ManagerRow = Counts & {
  username: string; full_name: string; zone_name: string; states: string[]; status: string; agents: number;
  overdue_follow_ups: number; last_login_at: string | null;
};
interface ReportData {
  totals: Counts & { avg_response_hours: number | null; overdue_follow_ups: number };
  by_type: Record<string, Counts>;
  by_state: StateRow[];
  by_assignee: PersonRow[];
  trend: { date: string; received: number; closed: number }[];
  scope: { zone_name: string; all_india: boolean; states: string[] };
  by_manager?: ManagerRow[];
  stale_leads?: { lead_type: string; id: number; name: string; city: string; state: string; assigned_to: string | null; waiting_hours: number }[];
  stale_count?: number;
  overdue_follow_ups?: { id: number; lead_name: string; city: string; assigned_to: string | null; text: string; follow_up_at: string; created_by_name: string }[];
  activity_today?: Record<string, number>;
}

const RANGES = [
  { key: "all", label: "All time" },
  { key: "1", label: "Today" },
  { key: "7", label: "7 days" },
  { key: "30", label: "30 days" },
  { key: "90", label: "90 days" },
  { key: "custom", label: "Custom" },
];

const SEGMENTS: { key: keyof Counts; label: string; cls: string }[] = [
  { key: "new", label: "New", cls: "bg-amber-400" },
  { key: "in_progress", label: "In progress", cls: "bg-blue-500" },
  { key: "responded", label: "Responded", cls: "bg-emerald-500" },
  { key: "called_closed", label: "Closed", cls: "bg-violet-500" },
];

/** Stacked bar: how far the leads of a row have got. */
function PipelineBar({ c, height = "h-2" }: { c: Counts; height?: string }) {
  if (!c.total) return <div className={`${height} rounded-full bg-slate-100`} />;
  return (
    <div className={`${height} rounded-full bg-slate-100 overflow-hidden flex`} title={SEGMENTS.map((s) => `${s.label}: ${c[s.key]}`).join(" · ")}>
      {SEGMENTS.map((s) => {
        const w = ((c[s.key] as number) / c.total) * 100;
        return w > 0 ? <div key={s.key} className={s.cls} style={{ width: `${w}%` }} /> : null;
      })}
    </div>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
      {SEGMENTS.map((s) => (
        <span key={s.key} className="inline-flex items-center gap-1.5"><span className={`w-2.5 h-2.5 rounded-sm ${s.cls}`} /> {s.label}</span>
      ))}
    </div>
  );
}

function Pct({ value }: { value: number }) {
  const tone = value >= 30 ? "text-emerald-700 bg-emerald-50" : value >= 10 ? "text-amber-700 bg-amber-50" : "text-slate-600 bg-slate-100";
  return <span className={`inline-block min-w-[46px] text-center px-1.5 py-0.5 rounded-md text-[11px] font-semibold ${tone}`}>{value}%</span>;
}

const num = (n: number, strong = false) => <span className={n ? (strong ? "font-semibold text-slate-900" : "text-slate-700") : "text-slate-300"}>{n}</span>;

function TrendChart({ data }: { data: ReportData["trend"] }) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.received, d.closed)));
  const total = data.reduce((s, d) => s + d.received, 0);
  const closed = data.reduce((s, d) => s + d.closed, 0);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-slate-900 flex items-center gap-2"><Activity className="w-4 h-4 text-slate-500" /> Daily trend</p>
        <div className="flex gap-4 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-slate-300" /> Received ({total})</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-violet-500" /> Closed ({closed})</span>
        </div>
      </div>
      <div className="flex items-end gap-[3px] h-32" role="img" aria-label={`Leads received ${total}, closed ${closed} in this period`}>
        {data.map((d) => (
          <div key={d.date} className="flex-1 h-full flex items-end gap-px group relative" title={`${new Date(d.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}: ${d.received} received, ${d.closed} closed`}>
            <div className="flex-1 rounded-t bg-slate-300 group-hover:bg-slate-400" style={{ height: `${(d.received / max) * 100}%`, minHeight: d.received ? 2 : 0 }} />
            <div className="flex-1 rounded-t bg-violet-500" style={{ height: `${(d.closed / max) * 100}%`, minHeight: d.closed ? 2 : 0 }} />
          </div>
        ))}
      </div>
      {data.length > 0 && (
        <div className="flex justify-between text-[10px] text-slate-400">
          <span>{new Date(data[0].date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</span>
          <span>{new Date(data[data.length - 1].date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</span>
        </div>
      )}
    </div>
  );
}

function downloadCsv(filename: string, header: string[], rows: (string | number | null)[][]) {
  const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const blob = new Blob([[header, ...rows].map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ReportView({
  token,
  role,
  accent,
  onAuthError,
  notify,
}: {
  token: string;
  role: "founder" | "manager" | "agent";
  accent: Accent;
  onAuthError: (err: PanelAuthError) => void;
  notify: (m: string, t?: "success" | "error" | "info") => void;
}) {
  const [range, setRange] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [type, setType] = useState("all");
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [openStates, setOpenStates] = useState<Record<string, boolean>>({});
  const [placeSearch, setPlaceSearch] = useState("");
  const [teamSort, setTeamSort] = useState<"closed" | "total" | "closed_pct" | "overdue">("closed");
  const a = ACCENT[accent];

  const load = async () => {
    const params = new URLSearchParams();
    if (type !== "all") params.set("type", type);
    if (range === "custom") {
      if (from) params.set("from", from);
      if (to) params.set("to", to);
    } else if (range !== "all") params.set("days", range);
    setLoading(true);
    try {
      setData(await panelFetch<ReportData>(`/api/panel/report/?${params.toString()}`, token));
    } catch (err: any) {
      if (err instanceof PanelAuthError) onAuthError(err);
      else notify(err?.message || "Could not load the report.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (range === "custom" && !from && !to) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, range, from, to, type]);

  const states = useMemo(() => {
    const q = placeSearch.trim().toLowerCase();
    if (!data) return [];
    if (!q) return data.by_state;
    return data.by_state
      .map((s) => (s.state.toLowerCase().includes(q) ? s : { ...s, cities: s.cities.filter((c) => c.city.toLowerCase().includes(q)) }))
      .filter((s) => s.state.toLowerCase().includes(q) || s.cities.length > 0);
  }, [data, placeSearch]);

  const team = useMemo(() => {
    const rows = [...(data?.by_assignee || [])];
    const key = { closed: "called_closed", total: "total", closed_pct: "closed_pct", overdue: "overdue_follow_ups" }[teamSort] as keyof PersonRow;
    rows.sort((x, y) => (y[key] as number) - (x[key] as number));
    return rows;
  }, [data, teamSort]);

  const exportReport = () => {
    if (!data) return;
    const header = ["State", "City", "Total", "Assigned", "Unassigned", "New", "In progress", "Responded", "Closed", "Closed %"];
    const rows: (string | number)[][] = [];
    data.by_state.forEach((s) => {
      rows.push([s.state, "(all cities)", s.total, s.assigned, s.unassigned, s.new, s.in_progress, s.responded, s.called_closed, s.closed_pct]);
      s.cities.forEach((c) => rows.push([s.state, c.city, c.total, c.assigned, c.unassigned, c.new, c.in_progress, c.responded, c.called_closed, c.closed_pct]));
    });
    if (role !== "agent" && data.by_assignee.length) {
      rows.push([], ["Assignee", "Manager", "Total", "", "", "New", "In progress", "Responded", "Closed", "Closed %", "Avg response (h)", "Overdue follow-ups"] as any);
      data.by_assignee.forEach((p) =>
        rows.push([p.full_name, p.manager || "", p.total, "", "", p.new, p.in_progress, p.responded, p.called_closed, p.closed_pct, p.avg_response_hours ?? "", p.overdue_follow_ups] as any)
      );
    }
    downloadCsv(`relux_report_${new Date().toISOString().slice(0, 10)}.csv`, header, rows);
    notify("Report downloaded.", "success");
  };

  const t = data?.totals;

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {RANGES.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setRange(r.key)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition ${range === r.key ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"}`}
              >
                {r.label}
              </button>
            ))}
            {range === "custom" && (
              <div className="flex items-center gap-2 text-xs">
                <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="border border-slate-200 rounded-lg px-2 py-1.5 text-slate-900" aria-label="From date" />
                <span className="text-slate-400">to</span>
                <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="border border-slate-200 rounded-lg px-2 py-1.5 text-slate-900" aria-label="To date" />
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <select value={type} onChange={(e) => setType(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 bg-white" aria-label="Lead type">
              <option value="all">All lead types</option>
              <option value="franchise">Franchise</option>
              <option value="zero_investment">Zero Investment</option>
              <option value="contact">Contact</option>
            </select>
            <button type="button" onClick={load} className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50" aria-label="Refresh report">
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button type="button" onClick={exportReport} disabled={!data} className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 ${a.solid}`}>
              <Download className="w-4 h-4" /> Export
            </button>
          </div>
        </div>
        {data && !data.scope.all_india && role !== "founder" && (
          <p className="mt-3 text-xs text-slate-500 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {role === "agent" ? "Your assigned leads" : `${data.scope.zone_name}: ${data.scope.states.join(", ")}`}</p>
        )}
      </Card>

      {!data ? (
        <div className="py-16 flex justify-center text-slate-400"><Loader2 className="w-6 h-6 animate-spin" /></div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <StatCard label="Total leads" value={t!.total} icon={Inbox} hint={role === "agent" ? "Assigned to you" : `${t!.assigned_pct}% assigned`} />
            {role !== "agent" ? (
              <StatCard label="Unassigned" value={t!.unassigned} icon={UserX} tone="rose" hint={`${t!.assigned} assigned`} />
            ) : (
              <StatCard label="New — not called" value={t!.new} icon={Clock} tone="amber" />
            )}
            <StatCard label="In process" value={t!.in_progress + t!.responded} icon={Zap} tone="blue" hint={`${t!.in_progress} in progress · ${t!.responded} responded`} />
            <StatCard label="Closed" value={t!.called_closed} icon={CheckCircle2} tone="violet" hint={`${t!.closed_pct}% of all leads`} />
            {role !== "agent" ? (
              <StatCard label="New (not contacted)" value={t!.new} icon={Hourglass} tone="amber" />
            ) : (
              <StatCard label="In progress" value={t!.in_progress} icon={Zap} tone="blue" />
            )}
            <StatCard label="Responded" value={t!.responded} icon={UserCheck} tone="emerald" hint={`${t!.done_pct}% responded or closed`} />
            <StatCard label="Avg response time" value={t!.avg_response_hours !== null ? `${t!.avg_response_hours}h` : "—"} icon={Timer} hint="From assigned to responded" />
            <StatCard label="Overdue follow-ups" value={t!.overdue_follow_ups} icon={AlarmClock} tone={t!.overdue_follow_ups ? "rose" : "slate"} />
          </div>

          {/* Pipeline + by type + trend */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            <Card className="p-5 space-y-4 lg:col-span-2">
              <p className="text-sm font-bold text-slate-900 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-slate-500" /> Pipeline</p>
              <PipelineBar c={t!} height="h-4" />
              <Legend />
              <div className="space-y-3 pt-2">
                {[["franchise", "Franchise"], ["zero_investment", "Zero Investment"], ["contact", "Contact"]].map(([k, label]) => {
                  const c = data.by_type[k];
                  if (!c) return null;
                  return (
                    <div key={k} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-700">{label}</span>
                        <span className="text-slate-500">{c.total} leads · {c.called_closed} closed <Pct value={c.closed_pct} /></span>
                      </div>
                      <PipelineBar c={c} />
                    </div>
                  );
                })}
              </div>
            </Card>
            <Card className="p-5 lg:col-span-3"><TrendChart data={data.trend} /></Card>
          </div>

          {/* State → City */}
          <Card className="overflow-hidden">
            <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-slate-900 flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-500" /> State & city breakdown</p>
                <p className="text-xs text-slate-500 mt-0.5">How many leads came in, how many are assigned, in process and closed. Click a state for its cities.</p>
              </div>
              <div className="relative sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={placeSearch} onChange={(e) => setPlaceSearch(e.target.value)} placeholder="Find a state or city…" className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-slate-400" />
              </div>
            </div>
            {states.length === 0 ? (
              <EmptyState icon={MapPin} title="No leads in this period" text="Try a longer date range." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[900px]">
                  <thead>
                    <tr className="text-left text-xs font-semibold text-slate-500 bg-slate-50/80 border-b border-slate-100">
                      <th className="px-5 py-3">State / City</th>
                      <th className="px-3 py-3 text-right">Total</th>
                      {role !== "agent" && <th className="px-3 py-3 text-right">Assigned</th>}
                      {role !== "agent" && <th className="px-3 py-3 text-right">Unassigned</th>}
                      <th className="px-3 py-3 text-right">New</th>
                      <th className="px-3 py-3 text-right">In progress</th>
                      <th className="px-3 py-3 text-right">Responded</th>
                      <th className="px-3 py-3 text-right">Closed</th>
                      <th className="px-3 py-3 text-right">Closed %</th>
                      <th className="px-5 py-3 w-40">Progress</th>
                    </tr>
                  </thead>
                  <tbody>
                    {states.map((s) => {
                      const open = openStates[s.state] || !!placeSearch.trim();
                      const Row = ({ c, name, sub }: { c: Counts; name: React.ReactNode; sub?: boolean }) => (
                        <>
                          <td className={`py-2.5 ${sub ? "pl-12 pr-5" : "px-5"}`}>{name}</td>
                          <td className="px-3 py-2.5 text-right">{num(c.total, true)}</td>
                          {role !== "agent" && <td className="px-3 py-2.5 text-right">{num(c.assigned)}</td>}
                          {role !== "agent" && <td className="px-3 py-2.5 text-right">{c.unassigned ? <span className="text-rose-600 font-semibold">{c.unassigned}</span> : num(0)}</td>}
                          <td className="px-3 py-2.5 text-right">{num(c.new)}</td>
                          <td className="px-3 py-2.5 text-right">{num(c.in_progress)}</td>
                          <td className="px-3 py-2.5 text-right">{num(c.responded)}</td>
                          <td className="px-3 py-2.5 text-right">{num(c.called_closed, true)}</td>
                          <td className="px-3 py-2.5 text-right"><Pct value={c.closed_pct} /></td>
                          <td className="px-5 py-2.5"><PipelineBar c={c} /></td>
                        </>
                      );
                      return (
                        <React.Fragment key={s.state}>
                          <tr className="border-t border-slate-100 hover:bg-slate-50/70 cursor-pointer" onClick={() => setOpenStates((o) => ({ ...o, [s.state]: !o[s.state] }))}>
                            <Row
                              c={s}
                              name={
                                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                                  {open ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                                  {s.state}
                                  <span className="text-[11px] font-normal text-slate-400">{s.zone_name} · {s.cities.length} cities</span>
                                </span>
                              }
                            />
                          </tr>
                          {open &&
                            s.cities.map((c) => (
                              <tr key={c.city} className="bg-slate-50/40 hover:bg-slate-50 text-[13px]">
                                <Row c={c} sub name={<span className="text-slate-700">{c.city}</span>} />
                              </tr>
                            ))}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <div className="px-5 py-3 border-t border-slate-100"><Legend /></div>
          </Card>

          {/* Team performance */}
          {role !== "agent" && (
            <Card className="overflow-hidden">
              <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900 flex items-center gap-2"><Users className="w-4 h-4 text-slate-500" /> Team performance</p>
                  <p className="text-xs text-slate-500 mt-0.5">Leads each person holds and how far they have taken them.</p>
                </div>
                <select value={teamSort} onChange={(e) => setTeamSort(e.target.value as any)} className="border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 bg-white" aria-label="Sort team">
                  <option value="closed">Sort: most closed</option>
                  <option value="closed_pct">Sort: best closing %</option>
                  <option value="total">Sort: most leads</option>
                  <option value="overdue">Sort: most overdue follow-ups</option>
                </select>
              </div>
              {team.length === 0 ? (
                <EmptyState icon={Users} title="No assigned leads in this period" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[880px]">
                    <thead>
                      <tr className="text-left text-xs font-semibold text-slate-500 bg-slate-50/80 border-b border-slate-100">
                        <th className="px-5 py-3">Person</th>
                        <th className="px-3 py-3 text-right">Leads</th>
                        <th className="px-3 py-3 text-right">New</th>
                        <th className="px-3 py-3 text-right">In progress</th>
                        <th className="px-3 py-3 text-right">Responded</th>
                        <th className="px-3 py-3 text-right">Closed</th>
                        <th className="px-3 py-3 text-right">Closed %</th>
                        <th className="px-3 py-3 text-right">Avg response</th>
                        <th className="px-3 py-3 text-right">Overdue</th>
                        <th className="px-5 py-3 w-36">Progress</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {team.map((p, i) => (
                        <tr key={p.username} className="hover:bg-slate-50/70">
                          <td className="px-5 py-2.5">
                            <div className="flex items-center gap-2">
                              <span className="w-5 text-[11px] font-bold text-slate-400">{i + 1}</span>
                              <div>
                                <p className="font-semibold text-slate-900">
                                  {p.full_name}
                                  {p.status !== "active" && <span className="ml-1.5 px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 text-[10px] font-semibold">{p.status === "bin" ? "In bin" : p.status === "inactive" ? "Deactivated" : "No login"}</span>}
                                </p>
                                <p className="text-[11px] text-slate-500">@{p.username} · {p.role}{p.manager ? ` · under ${p.manager}` : ""}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-right">{num(p.total, true)}</td>
                          <td className="px-3 py-2.5 text-right">{num(p.new)}</td>
                          <td className="px-3 py-2.5 text-right">{num(p.in_progress)}</td>
                          <td className="px-3 py-2.5 text-right">{num(p.responded)}</td>
                          <td className="px-3 py-2.5 text-right">{num(p.called_closed, true)}</td>
                          <td className="px-3 py-2.5 text-right"><Pct value={p.closed_pct} /></td>
                          <td className="px-3 py-2.5 text-right text-slate-700">{p.avg_response_hours !== null ? `${p.avg_response_hours}h` : "—"}</td>
                          <td className="px-3 py-2.5 text-right">{p.overdue_follow_ups ? <span className="text-rose-600 font-semibold">{p.overdue_follow_ups}</span> : num(0)}</td>
                          <td className="px-5 py-2.5"><PipelineBar c={p} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}

          {/* Founder only: full monitoring */}
          {role === "founder" && <FounderMonitoring data={data} />}
        </>
      )}
    </div>
  );
}

function FounderMonitoring({ data }: { data: ReportData }) {
  const act = data.activity_today || {};
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 pt-2">
        <ShieldAlert className="w-5 h-5 text-purple-600" />
        <h2 className="text-lg font-bold text-slate-900">Founder monitoring</h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard label="Logins today" value={act.logins ?? 0} icon={LogIn} />
        <StatCard label="Failed logins" value={act.failed_logins ?? 0} icon={ShieldAlert} tone={act.failed_logins ? "rose" : "slate"} />
        <StatCard label="Assignments" value={act.assignments ?? 0} icon={UserCheck} tone="blue" />
        <StatCard label="Status updates" value={act.status_changes ?? 0} icon={Zap} tone="emerald" />
        <StatCard label="Notes added" value={act.notes ?? 0} icon={Activity} tone="amber" />
        <StatCard label="CSV exports" value={act.exports ?? 0} icon={Download} tone="violet" />
      </div>

      {/* Managers */}
      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <p className="text-sm font-bold text-slate-900 flex items-center gap-2"><Users className="w-4 h-4 text-slate-500" /> Managers & their teams</p>
          <p className="text-xs text-slate-500 mt-0.5">Leads held by each manager and their agents in this period.</p>
        </div>
        {(data.by_manager || []).length === 0 ? (
          <EmptyState icon={Users} title="No managers yet" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[900px]">
              <thead>
                <tr className="text-left text-xs font-semibold text-slate-500 bg-slate-50/80 border-b border-slate-100">
                  <th className="px-5 py-3">Manager</th>
                  <th className="px-3 py-3">Territory</th>
                  <th className="px-3 py-3 text-right">Agents</th>
                  <th className="px-3 py-3 text-right">Leads</th>
                  <th className="px-3 py-3 text-right">In process</th>
                  <th className="px-3 py-3 text-right">Closed</th>
                  <th className="px-3 py-3 text-right">Closed %</th>
                  <th className="px-3 py-3 text-right">Overdue</th>
                  <th className="px-3 py-3">Last login</th>
                  <th className="px-5 py-3 w-36">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.by_manager!.map((m) => (
                  <tr key={m.username} className="hover:bg-slate-50/70">
                    <td className="px-5 py-2.5">
                      <p className="font-semibold text-slate-900">
                        {m.full_name}
                        {m.status !== "active" && <span className="ml-1.5 px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 text-[10px] font-semibold">{m.status === "bin" ? "In bin" : "Deactivated"}</span>}
                      </p>
                      <p className="text-[11px] text-slate-500">@{m.username}</p>
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="text-slate-800 text-xs font-semibold">{m.zone_name}</p>
                      <p className="text-[11px] text-slate-500 max-w-[200px] truncate" title={m.states.join(", ")}>{m.states.length ? m.states.join(", ") : "All India"}</p>
                    </td>
                    <td className="px-3 py-2.5 text-right">{num(m.agents)}</td>
                    <td className="px-3 py-2.5 text-right">{num(m.total, true)}</td>
                    <td className="px-3 py-2.5 text-right">{num(m.in_progress + m.responded)}</td>
                    <td className="px-3 py-2.5 text-right">{num(m.called_closed, true)}</td>
                    <td className="px-3 py-2.5 text-right"><Pct value={m.closed_pct} /></td>
                    <td className="px-3 py-2.5 text-right">{m.overdue_follow_ups ? <span className="text-rose-600 font-semibold">{m.overdue_follow_ups}</span> : num(0)}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-500">{m.last_login_at ? new Date(m.last_login_at).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit" }) : "Never"}</td>
                    <td className="px-5 py-2.5"><PipelineBar c={m} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Stale leads */}
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Hourglass className="w-4 h-4 text-amber-500" /> Leads waiting too long
              {!!data.stale_count && <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px]">{data.stale_count}</span>}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Unassigned for over 24 hours, or assigned but not contacted for over 48 hours.</p>
          </div>
          {(data.stale_leads || []).length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500 text-center">Nothing waiting. 🎉</p>
          ) : (
            <ul className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {data.stale_leads!.map((l) => (
                <li key={`${l.lead_type}-${l.id}`} className="px-5 py-2.5 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{l.name}</p>
                    <p className="text-[11px] text-slate-500">{[l.city, l.state].filter(Boolean).join(", ")} · {l.assigned_to ? `with ${l.assigned_to}` : "unassigned"}</p>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200 text-[11px] font-semibold">
                    {l.waiting_hours >= 48 ? `${Math.round(l.waiting_hours / 24)} days` : `${l.waiting_hours} h`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Overdue follow-ups across the company */}
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlarmClock className="w-4 h-4 text-rose-500" /> Overdue follow-ups (all teams)
              {!!data.overdue_follow_ups?.length && <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11px]">{data.overdue_follow_ups.length}</span>}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Calls / messages that were promised but not marked done.</p>
          </div>
          {(data.overdue_follow_ups || []).length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500 text-center">No overdue follow-ups. 🎉</p>
          ) : (
            <ul className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {data.overdue_follow_ups!.map((n) => (
                <li key={n.id} className="px-5 py-2.5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-slate-900 truncate">{n.lead_name} <span className="font-normal text-[11px] text-slate-500">· {n.city}</span></p>
                    <span className="shrink-0 text-[11px] font-semibold text-rose-600">
                      {new Date(n.follow_up_at).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-1">{n.text}</p>
                  <p className="text-[11px] text-slate-400">{n.assigned_to ? `Assigned to ${n.assigned_to}` : "Unassigned"} · note by {n.created_by_name}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
