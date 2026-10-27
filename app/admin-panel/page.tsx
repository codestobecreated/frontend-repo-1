"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Download,
  Inbox,
  Loader2,
  MapPin,
  MessageSquare,
  Search,
  ShieldCheck,
  UserPlus,
  UserX,
  Users,
  X,
  Zap,
} from "lucide-react";
import { BASE_URL } from "@/app/ui/baceurl";
import { panelFetch, panelLogin, PanelAuthError, sessionEndMessage, useSessionWatch, ZonesResponse } from "@/app/ui/panel/api";
import { AccountFormModal, BinDialog, TeamAccount, TeamDirectory, useTeamAccounts } from "@/app/ui/panel/TeamManagement";
import {
  Card,
  EmptyState,
  inputBase,
  LeadDrawer,
  LeadType,
  leadEndpoint,
  LoginScreen,
  PanelShell,
  Segmented,
  StatCard,
  StatusBadge,
  StatusChips,
  timeAgo,
  Toasts,
  useToasts,
} from "@/app/ui/panel/kit";
import { FollowUpsCard } from "@/app/ui/panel/Notes";
import { ReportView } from "@/app/ui/panel/Report";
import { AppHeaderActions, InstallBanner, useInstallPrompt, usePanelAlerts, useServiceWorker } from "@/app/ui/panel/pwa";

const PAGE_SIZE = 50;
const EMPTY_COUNTS = { total: 0, new: 0, in_progress: 0, responded: 0, called_closed: 0 };

export default function AdminPanel() {
  const { toasts, notify } = useToasts();
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authToken, setAuthToken] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Filters
  const [activeTab, setActiveTab] = useState<LeadType>("franchise");
  const [statusFilter, setStatusFilter] = useState("all");
  const [regionFilter, setRegionFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [assignedFilter, setAssignedFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Data
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    franchise: EMPTY_COUNTS, zero_investment: EMPTY_COUNTS, contact: EMPTY_COUNTS, total: { ...EMPTY_COUNTS, unassigned: 0 }, regions: [], cities: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Selection & dialogs
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [bulkAgent, setBulkAgent] = useState("");
  const [isBulkAssigning, setIsBulkAssigning] = useState(false);
  const [openLead, setOpenLead] = useState<any | null>(null);
  const [view, setView] = useState<"leads" | "report">("leads");
  const [followUpsVersion, setFollowUpsVersion] = useState(0);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showTerritory, setShowTerritory] = useState(false);
  const [territory, setTerritory] = useState<ZonesResponse | null>(null);
  const [activeTerritoryState, setActiveTerritoryState] = useState<string | null>(null);
  const [showAgents, setShowAgents] = useState(false);
  const [showAgentForm, setShowAgentForm] = useState(false);
  const [editingAgent, setEditingAgent] = useState<TeamAccount | null>(null);
  const [binTarget, setBinTarget] = useState<TeamAccount | null>(null);

  // Esc closes My Agents (but not while the agent form or bin dialog on top of it is open)
  useEffect(() => {
    if (!showAgents) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !showAgentForm && !binTarget && setShowAgents(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showAgents, showAgentForm, binTarget]);

  const handleLogout = (message?: string) => {
    localStorage.removeItem("relux_admin_token");
    localStorage.removeItem("relux_admin_username");
    setAuthToken("");
    setIsAuthenticated(false);
    setPasswordInput("");
    setEnquiries([]);
    setTerritory(null);
    setOpenLead(null);
    if (message) setAuthError(message);
    else notify("Logged out.", "info");
  };

  // Backend ended the session (deactivated, moved to bin, password changed, expired)
  const handleSessionEnded = (err: PanelAuthError) => handleLogout(sessionEndMessage(err.code, err.message));
  const handleError = (err: any, fallback: string) => {
    if (err instanceof PanelAuthError) handleSessionEnded(err);
    else notify(err?.message || fallback, "error");
  };

  const team = useTeamAccounts(isAuthenticated ? authToken : "", handleSessionEnded, notify);
  useSessionWatch(isAuthenticated ? authToken : "", handleSessionEnded);

  // Installable app + notifications / icon badge
  const swReg = useServiceWorker("/admin-panel");
  const install = useInstallPrompt();
  const openLeadById = async (ref: { lead_type: LeadType; id: number }) => {
    try {
      const lead = await panelFetch(`/api/admin/${leadEndpoint(ref.lead_type)}/${ref.id}/`, authToken);
      setActiveTab(ref.lead_type);
      setOpenLead(lead);
    } catch (err) {
      handleError(err, "Could not open this lead.");
    }
  };
  const alerts = usePanelAlerts({
    token: isAuthenticated ? authToken : "",
    storageKey: `manager:${user?.username || ""}`,
    panelPath: "/admin-panel",
    registration: swReg,
    onOpenLead: openLeadById,
    onNewLeads: () => { fetchEnquiries(); fetchStats(); },
  });
  // Only own, active agents can receive leads
  const myAgents = team.active.filter((a) => a.role === "agent" && a.is_active);

  useEffect(() => {
    const savedToken = localStorage.getItem("relux_admin_token");
    if (!savedToken) return;
    panelFetch("/api/auth/me/", savedToken)
      .then((data: any) => {
        setUser(data.user);
        setAuthToken(savedToken);
        setIsAuthenticated(true);
      })
      .catch((err) => {
        if (err instanceof PanelAuthError) {
          localStorage.removeItem("relux_admin_token");
          setAuthError(sessionEndMessage(err.code, err.message));
          return;
        }
        // Server briefly unreachable: keep the login; the next calls retry and 401s still log out
        setAuthToken(savedToken);
        setIsAuthenticated(true);
        setTimeout(() => panelFetch("/api/auth/me/", savedToken).then((d: any) => setUser(d.user)).catch(() => {}), 3000);
      });
  }, []);

  // Debounce typing in the search box
  useEffect(() => {
    const t = setTimeout(() => setSearchQuery(searchInput.trim()), 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchEnquiries = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (regionFilter !== "all") params.set("state", regionFilter);
      if (cityFilter !== "all") params.set("city", cityFilter);
      if (assignedFilter !== "all") params.set("assigned_to", assignedFilter);
      if (searchQuery) params.set("search", searchQuery);
      const qs = params.toString();
      const data = await panelFetch<any[]>(`/api/admin/${leadEndpoint(activeTab)}/${qs ? `?${qs}` : ""}`, authToken);
      setEnquiries(Array.isArray(data) ? data : []);
      setVisibleCount(PAGE_SIZE);
    } catch (err) {
      handleError(err, "Could not load leads.");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      setStats(await panelFetch("/api/admin/stats/", authToken));
    } catch (err) {
      handleError(err, "Could not load stats.");
    }
  };

  useEffect(() => {
    if (isAuthenticated && authToken) fetchEnquiries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, authToken, activeTab, statusFilter, regionFilter, cityFilter, assignedFilter, searchQuery]);

  useEffect(() => {
    if (isAuthenticated && authToken) fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, authToken]);

  useEffect(() => setSelectedIds(new Set()), [activeTab, statusFilter, regionFilter, cityFilter, assignedFilter, searchQuery]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!usernameInput.trim() || !passwordInput.trim()) {
      setAuthError("Enter your manager username and password.");
      return;
    }
    setIsLoggingIn(true);
    try {
      const data = await panelLogin("admin", usernameInput.trim(), passwordInput.trim());
      localStorage.setItem("relux_admin_token", data.token);
      localStorage.setItem("relux_admin_username", data.user.username);
      setUser(data.user);
      setAuthToken(data.token);
      setIsAuthenticated(true);
      setPasswordInput("");
      notify(`Welcome ${data.user.full_name || data.user.username} — ${data.user.zone_name}.`, "success");
    } catch (err: any) {
      setAuthError(err?.message || "Login failed.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const openTerritory = async () => {
    setShowTerritory(true);
    try {
      const data = await panelFetch<ZonesResponse>("/api/panel/zones/", authToken);
      setTerritory(data);
      setActiveTerritoryState(data.zones[0]?.states[0]?.name || null);
    } catch (err) {
      handleError(err, "Could not load your territory.");
    }
  };

  const handleBulkAssign = async () => {
    if (!bulkAgent) return notify("Choose an agent first.", "error");
    setIsBulkAssigning(true);
    try {
      const result: any = await panelFetch(`/api/admin/${leadEndpoint(activeTab)}/bulk_assign/`, authToken, {
        method: "POST",
        body: { ids: Array.from(selectedIds), assigned_to: bulkAgent },
      });
      const agent = myAgents.find((a) => a.username === bulkAgent);
      notify(`${result.updated} lead${result.updated === 1 ? "" : "s"} assigned to ${agent?.full_name || bulkAgent}.`, "success");
      setSelectedIds(new Set());
      setBulkAgent("");
      fetchEnquiries();
      fetchStats();
    } catch (err) {
      handleError(err, "Bulk assign failed.");
    } finally {
      setIsBulkAssigning(false);
    }
  };

  const downloadServerCsv = (all: boolean) => {
    const params = new URLSearchParams({ type: all ? "all" : activeTab, token: authToken });
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (regionFilter !== "all") params.set("state", regionFilter);
    if (cityFilter !== "all") params.set("city", cityFilter);
    if (assignedFilter !== "all") params.set("assigned_to", assignedFilter);
    if (searchQuery) params.set("search", searchQuery);
    window.open(`${BASE_URL}/api/admin/export/?${params.toString()}`, "_blank");
    setShowExportMenu(false);
    notify("Preparing CSV download…", "info");
  };

  const exportSelected = () => {
    const rows = enquiries.filter((e) => selectedIds.has(e.id));
    if (!rows.length) return;
    const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const header = ["ID", "Name", "Email", "Phone", "State", "City", "Status", "Assigned To", "Note", "Received"];
    const lines = rows.map((r) =>
      [r.id, r.full_name || r.name, r.email, r.phone, r.state, r.city, r.status, r.assigned_to || "Unassigned", r.response_note, r.created_at].map(esc).join(",")
    );
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `relux_selected_${rows.length}_leads.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${rows.length} selected leads.`, "success");
  };

  const tabCounts = stats[activeTab] || EMPTY_COUNTS;
  const statusCounts = { all: tabCounts.total, ...tabCounts };
  const agentName = (username?: string | null) => {
    if (!username) return null;
    const a = team.active.find((x) => x.username === username) || team.binned.find((x) => x.username === username);
    return a ? a.full_name : username;
  };
  const filtersActive = regionFilter !== "all" || cityFilter !== "all" || assignedFilter !== "all" || statusFilter !== "all" || !!searchQuery;
  const shown = useMemo(() => enquiries.slice(0, visibleCount), [enquiries, visibleCount]);
  const allShownSelected = shown.length > 0 && shown.every((e) => selectedIds.has(e.id));

  if (!isAuthenticated) {
    return (
      <LoginScreen
        accent="emerald"
        icon={ShieldCheck}
        title="Manager Panel"
        subtitle="Leads, agents and follow-ups for your territory"
        usernameLabel="Manager username"
        username={usernameInput}
        setUsername={setUsernameInput}
        password={passwordInput}
        setPassword={setPasswordInput}
        loading={isLoggingIn}
        error={authError}
        hint="Use the login the Founder created for you."
        onSubmit={handleLogin}
      />
    );
  }

  return (
    <>
      <Toasts toasts={toasts} />
      <PanelShell
        accent="emerald"
        icon={BarChart3}
        title="Manager Panel"
        userName={user?.full_name || user?.username || "Manager"}
        roleLabel="Manager"
        meta={
          <button type="button" onClick={openTerritory} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold hover:bg-emerald-100" title="See your states, cities & lead counts">
            <Compass className="w-3.5 h-3.5" />
            {user?.zone_name || "Territory"}
            <span className="font-normal text-emerald-600 max-w-[220px] truncate">• {user?.all_india ? "All India" : (user?.states || []).join(", ")}</span>
          </button>
        }
        actions={
          <>
            <AppHeaderActions alerts={alerts} install={install} />
            <button type="button" onClick={() => { setShowAgents(true); team.reload(); }} className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <Users className="w-4 h-4" /> My Agents <span className="px-1.5 rounded-md bg-slate-100 text-xs">{myAgents.length}</span>
            </button>
            <div className="relative">
              <button type="button" onClick={() => setShowExportMenu(!showExportMenu)} className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                <Download className="w-4 h-4" /> <span className="hidden sm:inline">Export</span> <ChevronDown className="w-4 h-4" />
              </button>
              {showExportMenu && (
                <div className="absolute right-0 mt-2 w-60 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 z-50">
                  <button type="button" onClick={() => downloadServerCsv(false)} className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50">This list (with filters)</button>
                  <button type="button" onClick={() => downloadServerCsv(true)} className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50">All lead types</button>
                </div>
              )}
            </div>
          </>
        }
        onRefresh={() => { fetchEnquiries(); fetchStats(); team.reload(); }}
        refreshing={isLoading}
        onLogout={() => handleLogout()}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Leads in your territory</h1>
            <p className="text-sm text-slate-500 mt-1">Assign new leads to your agents and track every follow-up.</p>
          </div>
          <button type="button" onClick={() => { setShowAgents(true); team.reload(); }} className="sm:hidden inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">
            <Users className="w-4 h-4" /> My Agents ({myAgents.length})
          </button>
        </div>

        <InstallBanner appName="Relux Manager" alerts={alerts} install={install} />

        <Segmented
          accent="emerald"
          value={view}
          onChange={setView}
          options={[
            { value: "leads", label: "Leads", icon: Inbox },
            { value: "report", label: "Report", icon: BarChart3 },
          ]}
        />

        {view === "report" ? (
          <ReportView token={authToken} role="manager" accent="emerald" onAuthError={handleSessionEnded} notify={notify} />
        ) : (
        <>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          <StatCard label="Unassigned" value={stats.total?.unassigned ?? 0} icon={UserX} tone="rose" hint="Needs an agent" active={assignedFilter === "unassigned"} onClick={() => setAssignedFilter(assignedFilter === "unassigned" ? "all" : "unassigned")} />
          <StatCard label="New" value={stats.total?.new ?? 0} icon={Clock} tone="amber" hint="Not contacted" active={statusFilter === "new"} onClick={() => setStatusFilter(statusFilter === "new" ? "all" : "new")} />
          <StatCard label="In progress" value={stats.total?.in_progress ?? 0} icon={Zap} tone="blue" active={statusFilter === "in_progress"} onClick={() => setStatusFilter(statusFilter === "in_progress" ? "all" : "in_progress")} />
          <StatCard label="Responded" value={stats.total?.responded ?? 0} icon={CheckCircle2} tone="emerald" active={statusFilter === "responded"} onClick={() => setStatusFilter(statusFilter === "responded" ? "all" : "responded")} />
          <StatCard label="Closed" value={stats.total?.called_closed ?? 0} icon={CheckCircle2} tone="violet" active={statusFilter === "called_closed"} onClick={() => setStatusFilter(statusFilter === "called_closed" ? "all" : "called_closed")} />
        </div>

        <FollowUpsCard
          token={authToken}
          refreshKey={`${followUpsVersion}|${alerts.dueCount}`}
          showAssignee
          onOpen={(n) => openLeadById({ lead_type: n.lead_type, id: n.lead_id })}
          onAuthError={handleSessionEnded}
          notify={notify}
        />

        <Card className="p-4 sm:p-5 space-y-4">
          <Segmented
            accent="emerald"
            value={activeTab}
            onChange={(v) => { setActiveTab(v); setRegionFilter("all"); setCityFilter("all"); }}
            options={[
              { value: "franchise", label: "Franchise", icon: Building2, count: stats.franchise?.total ?? 0 },
              { value: "zero_investment", label: "Zero Investment", icon: Zap, count: stats.zero_investment?.total ?? 0 },
              { value: "contact", label: "Contact", icon: MessageSquare, count: stats.contact?.total ?? 0 },
            ]}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search name, phone, email…" className={`${inputBase} pl-9 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10`} />
            </div>
            <select value={regionFilter} onChange={(e) => { setRegionFilter(e.target.value); setCityFilter("all"); }} className={`${inputBase} focus:border-emerald-500`} aria-label="State">
              <option value="all">All states</option>
              {(stats.regions || []).map((r: string) => <option key={r} value={r}>{r}</option>)}
            </select>
            <select value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} className={`${inputBase} focus:border-emerald-500`} aria-label="City">
              <option value="all">All cities</option>
              {(stats.cities || []).map((c: string) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={assignedFilter} onChange={(e) => setAssignedFilter(e.target.value)} className={`${inputBase} focus:border-emerald-500`} aria-label="Assigned agent">
              <option value="all">Any agent</option>
              <option value="unassigned">Unassigned only</option>
              {myAgents.map((a) => <option key={a.username} value={a.username}>{a.full_name}</option>)}
            </select>
          </div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <StatusChips value={statusFilter} onChange={setStatusFilter} counts={statusCounts} />
            {filtersActive && (
              <button
                type="button"
                onClick={() => { setStatusFilter("all"); setRegionFilter("all"); setCityFilter("all"); setAssignedFilter("all"); setSearchInput(""); }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" /> Clear filters
              </button>
            )}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing <b className="text-slate-900">{shown.length}</b> of <b className="text-slate-900">{enquiries.length}</b> leads
            </span>
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
          </div>
          {!isLoading && enquiries.length === 0 ? (
            <EmptyState icon={Inbox} title="No leads found" text={filtersActive ? "Try clearing some filters." : "New leads in your territory will appear here."} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[820px]">
                <thead>
                  <tr className="text-left text-xs font-semibold text-slate-500 bg-slate-50/80 border-b border-slate-100">
                    <th className="pl-5 pr-2 py-3 w-10">
                      <input
                        type="checkbox"
                        aria-label="Select all shown leads"
                        checked={allShownSelected}
                        onChange={() => setSelectedIds(allShownSelected ? new Set() : new Set(shown.map((e) => e.id)))}
                        className="w-4 h-4 accent-emerald-600 cursor-pointer"
                      />
                    </th>
                    <th className="px-3 py-3">Lead</th>
                    <th className="px-3 py-3">Location</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Assigned to</th>
                    <th className="px-3 py-3">Received</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {shown.map((item) => {
                    const name = item.full_name || item.name || "N/A";
                    const selected = selectedIds.has(item.id);
                    return (
                      <tr key={item.id} className={`cursor-pointer transition ${selected ? "bg-emerald-50/60" : "hover:bg-slate-50/70"}`} onClick={() => setOpenLead(item)}>
                        <td className="pl-5 pr-2 py-3" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            aria-label={`Select ${name}`}
                            checked={selected}
                            onChange={() => setSelectedIds((prev) => { const n = new Set(prev); if (n.has(item.id)) n.delete(item.id); else n.add(item.id); return n; })}
                            className="w-4 h-4 accent-emerald-600 cursor-pointer"
                          />
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-semibold text-slate-900">{name}</p>
                          <p className="text-xs text-slate-500">{item.phone}{item.email ? ` • ${item.email}` : ""}</p>
                        </td>
                        <td className="px-3 py-3 text-slate-700">
                          <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-400" />{[item.city, item.state].filter(Boolean).join(", ") || "—"}</span>
                        </td>
                        <td className="px-3 py-3"><StatusBadge status={item.status} /></td>
                        <td className="px-3 py-3">
                          {item.assigned_to ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">{agentName(item.assigned_to)}</span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-medium ring-1 ring-inset ring-rose-200">Unassigned</span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-500 whitespace-nowrap">{timeAgo(item.created_at)}</td>
                        <td className="px-5 py-3 text-right">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">Open <ChevronRight className="w-4 h-4" /></span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {enquiries.length > visibleCount && (
            <div className="p-4 border-t border-slate-100 text-center">
              <button type="button" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Show {Math.min(PAGE_SIZE, enquiries.length - visibleCount)} more
              </button>
            </div>
          )}
        </Card>
        {selectedIds.size > 0 && <div className="h-20" />}
        </>
        )}
      </PanelShell>

      {/* Bulk action bar */}
      {view === "leads" && selectedIds.size > 0 && (
        <div className="fixed bottom-4 inset-x-0 z-[70] px-4">
          <div className="max-w-3xl mx-auto bg-slate-900 text-white rounded-2xl shadow-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3">
            <span className="text-sm font-semibold whitespace-nowrap">{selectedIds.size} selected</span>
            <select value={bulkAgent} onChange={(e) => setBulkAgent(e.target.value)} className="flex-1 bg-white text-slate-900 rounded-xl px-3 py-2 text-sm outline-none" aria-label="Assign selected to">
              <option value="">{myAgents.length ? "Assign to agent…" : "No active agents — create one in My Agents"}</option>
              {myAgents.map((a) => <option key={a.username} value={a.username}>{a.full_name} (@{a.username})</option>)}
            </select>
            <div className="flex items-center gap-2">
              <button type="button" onClick={handleBulkAssign} disabled={!bulkAgent || isBulkAssigning} className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-900 text-sm font-semibold disabled:opacity-50 flex items-center gap-1.5">
                {isBulkAssigning && <Loader2 className="w-4 h-4 animate-spin" />} Assign
              </button>
              <button type="button" onClick={exportSelected} className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold">Export</button>
              <button type="button" onClick={() => setSelectedIds(new Set())} className="p-2 rounded-xl hover:bg-white/10" aria-label="Clear selection"><X className="w-4 h-4" /></button>
            </div>
          </div>
        </div>
      )}

      <LeadDrawer
        lead={openLead}
        leadType={activeTab}
        accent="emerald"
        token={authToken}
        apiBase="/api/admin"
        assignees={myAgents}
        onClose={() => setOpenLead(null)}
        onSaved={(updated) => {
          setEnquiries((prev) => prev.map((l) => (l.id === updated.id ? { ...l, ...updated } : l)));
          setOpenLead((cur: any) => (cur ? { ...cur, ...updated } : cur));
          fetchStats();
          setFollowUpsVersion((v) => v + 1);
        }}
        onAuthError={handleSessionEnded}
        notify={notify}
      />

      {/* My Agents */}
      {showAgents && (
        <div className="fixed inset-0 z-50 bg-slate-900/30 flex items-center justify-center p-4" onClick={() => setShowAgents(false)}>
          <div className="bg-slate-50 w-full max-w-5xl rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center"><UserPlus className="w-5 h-5" /></div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">My Agents</h3>
                  <p className="text-xs text-slate-500">Agents log in at /agent-panel and see only the leads you assign them</p>
                </div>
              </div>
              <button type="button" onClick={() => setShowAgents(false)} className="p-2 text-slate-500 hover:bg-white rounded-xl" aria-label="Close"><X className="w-5 h-5" /></button>
            </div>
            <TeamDirectory
              team={team}
              token={authToken}
              viewerRole="manager"
              notify={notify}
              onAuthError={handleSessionEnded}
              onCreate={() => { setEditingAgent(null); setShowAgentForm(true); }}
              onEdit={(acc) => { setEditingAgent(acc); setShowAgentForm(true); }}
              onBin={(acc) => setBinTarget(acc)}
            />
          </div>
        </div>
      )}
      <AccountFormModal
        open={showAgentForm}
        account={editingAgent}
        managers={[]}
        token={authToken}
        viewerRole="manager"
        notify={notify}
        onAuthError={handleSessionEnded}
        onClose={() => { setShowAgentForm(false); setEditingAgent(null); }}
        onSaved={() => { team.reload(); fetchStats(); }}
      />
      <BinDialog
        account={binTarget}
        assignees={team.active.filter((a) => a.role === "agent")}
        token={authToken}
        viewerRole="manager"
        notify={notify}
        onAuthError={handleSessionEnded}
        onClose={() => setBinTarget(null)}
        onDone={() => { team.reload(); fetchEnquiries(); fetchStats(); }}
      />

      {/* Territory coverage */}
      {showTerritory && (
        <div className="fixed inset-0 z-50 bg-slate-900/30 flex items-center justify-center p-4" onClick={() => setShowTerritory(false)}>
          <div className="bg-white w-full max-w-2xl rounded-2xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2"><Compass className="w-5 h-5 text-emerald-600" /> {user?.zone_name} coverage</h3>
                <p className="text-xs text-slate-500 mt-0.5">You only see leads from these states and cities. Counts are live.</p>
              </div>
              <button type="button" onClick={() => setShowTerritory(false)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl" aria-label="Close"><X className="w-5 h-5" /></button>
            </div>
            {!territory ? (
              <div className="py-10 flex justify-center text-slate-400"><Loader2 className="w-5 h-5 animate-spin" /></div>
            ) : (
              territory.zones.map((zone) => (
                <div key={zone.id} className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-900">{zone.name} • {zone.states.length} states • {zone.city_count} cities</span>
                    <span className="text-emerald-700 font-semibold">{zone.leads} leads ({zone.new} new)</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {zone.states.map((st) => (
                      <button
                        key={st.name}
                        type="button"
                        onClick={() => setActiveTerritoryState(st.name)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${activeTerritoryState === st.name ? "bg-emerald-600 border-emerald-600 text-white" : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"}`}
                      >
                        {st.name} · {st.leads}
                      </button>
                    ))}
                  </div>
                  {zone.states.filter((st) => st.name === activeTerritoryState).map((st) => (
                    <div key={st.name} className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">Cities with leads in {st.name}</span>
                        <button type="button" onClick={() => { setRegionFilter(st.name); setCityFilter("all"); setShowTerritory(false); }} className="font-semibold text-emerald-700 hover:underline">Show these leads</button>
                      </div>
                      {st.cities.length === 0 ? (
                        <p className="text-xs text-slate-500">No leads from {st.name} yet.</p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {st.cities.map((c) => (
                            <button key={c.name} type="button" onClick={() => { setRegionFilter(st.name); setCityFilter(c.name); setShowTerritory(false); }} className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-emerald-300 text-xs text-slate-700">
                              {c.name} <span className="text-slate-400">({c.leads})</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </>
  );
}
