"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Building2,
  ChevronRight,
  Clock,
  Headphones,
  Inbox,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Search,
  ShieldCheck,
  Zap,
  CheckCircle2,
} from "lucide-react";
import { panelFetch, panelLogin, PanelAuthError, sessionEndMessage, useSessionWatch } from "@/app/ui/panel/api";
import {
  Card,
  EmptyState,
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
  whatsappLink,
} from "@/app/ui/panel/kit";
import { FollowUpsCard } from "@/app/ui/panel/Notes";
import { ReportView } from "@/app/ui/panel/Report";
import { AppHeaderActions, InstallBanner, useInstallPrompt, usePanelAlerts, useServiceWorker } from "@/app/ui/panel/pwa";

const LEAD_TYPES: LeadType[] = ["franchise", "zero_investment", "contact"];

export default function AgentPanel() {
  const { toasts, notify } = useToasts();
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [agentToken, setAgentToken] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<any>(null);

  const [activeTab, setActiveTab] = useState<LeadType>("franchise");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [leads, setLeads] = useState<Record<LeadType, any[]>>({ franchise: [], zero_investment: [], contact: [] });
  const [isLoading, setIsLoading] = useState(false);
  const [openLead, setOpenLead] = useState<any | null>(null);
  const [view, setView] = useState<"leads" | "report">("leads");
  const [followUpsVersion, setFollowUpsVersion] = useState(0);

  const handleLogout = (message?: string) => {
    localStorage.removeItem("relux_agent_username");
    localStorage.removeItem("relux_agent_token");
    setIsLoggedIn(false);
    setAgentToken("");
    setPasswordInput("");
    setLeads({ franchise: [], zero_investment: [], contact: [] });
    setOpenLead(null);
    if (message) setAuthError(message);
    else notify("Logged out.", "info");
  };

  // Backend ended the session (deactivated, moved to bin, password changed, expired)
  const handleSessionEnded = (err: PanelAuthError) => handleLogout(sessionEndMessage(err.code, err.message));
  useSessionWatch(isLoggedIn ? agentToken : "", handleSessionEnded);

  // Installable app + notifications / icon badge
  const swReg = useServiceWorker("/agent-panel");
  const install = useInstallPrompt();
  const openLeadById = async (ref: { lead_type: LeadType; id: number }) => {
    let lead = leads[ref.lead_type].find((l) => l.id === ref.id);
    if (!lead) {
      try {
        lead = await panelFetch(`/api/agent/${leadEndpoint(ref.lead_type)}/${ref.id}/`, agentToken);
      } catch {
        return notify("This lead is no longer assigned to you.", "info");
      }
    }
    setActiveTab(ref.lead_type);
    setOpenLead(lead);
  };
  const alerts = usePanelAlerts({
    token: isLoggedIn ? agentToken : "",
    storageKey: `agent:${user?.username || ""}`,
    panelPath: "/agent-panel",
    registration: swReg,
    onOpenLead: openLeadById,
    onNewLeads: () => fetchLeads(),
  });

  useEffect(() => {
    const savedToken = localStorage.getItem("relux_agent_token");
    if (!savedToken) return;
    panelFetch("/api/auth/me/", savedToken)
      .then((data: any) => {
        setUser(data.user);
        setAgentToken(savedToken);
        setIsLoggedIn(true);
      })
      .catch((err) => {
        if (err instanceof PanelAuthError) {
          localStorage.removeItem("relux_agent_token");
          setAuthError(sessionEndMessage(err.code, err.message));
          return;
        }
        // Server briefly unreachable: keep the login; the next calls retry and 401s still log out
        setAgentToken(savedToken);
        setIsLoggedIn(true);
        setTimeout(() => panelFetch("/api/auth/me/", savedToken).then((d: any) => setUser(d.user)).catch(() => {}), 3000);
      });
  }, []);

  const fetchLeads = async () => {
    if (!agentToken) return;
    setIsLoading(true);
    try {
      // All three lists at once so the tab counts are always right
      const [f, z, c] = await Promise.all(LEAD_TYPES.map((t) => panelFetch<any[]>(`/api/agent/${leadEndpoint(t)}/`, agentToken)));
      setLeads({ franchise: f || [], zero_investment: z || [], contact: c || [] });
    } catch (err: any) {
      if (err instanceof PanelAuthError) handleSessionEnded(err);
      else notify(err?.message || "Could not load your leads.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn && agentToken) fetchLeads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn, agentToken]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!usernameInput.trim() || !passwordInput.trim()) {
      setAuthError("Enter your username and password.");
      return;
    }
    setIsAuthenticating(true);
    try {
      const data = await panelLogin("agent", usernameInput.trim(), passwordInput.trim());
      localStorage.setItem("relux_agent_username", data.user.username);
      localStorage.setItem("relux_agent_token", data.token);
      setUser(data.user);
      setAgentToken(data.token);
      setIsLoggedIn(true);
      setPasswordInput("");
      notify(`Welcome, ${data.user.full_name || data.user.username}!`, "success");
    } catch (err: any) {
      setAuthError(err?.message || "Login failed.");
    } finally {
      setIsAuthenticating(false);
    }
  };

  const all = leads[activeTab];
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: all.length };
    all.forEach((l) => (counts[l.status] = (counts[l.status] || 0) + 1));
    return counts;
  }, [all]);

  const visible = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return all.filter((l) => {
      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      if (!q) return true;
      return [l.full_name, l.name, l.phone, l.email, l.city, l.state].some((v) => (v || "").toString().toLowerCase().includes(q));
    });
  }, [all, statusFilter, searchQuery]);

  const totals = useMemo(() => {
    const everything = [...leads.franchise, ...leads.zero_investment, ...leads.contact];
    return {
      total: everything.length,
      new: everything.filter((l) => l.status === "new").length,
      progress: everything.filter((l) => l.status === "in_progress").length,
      done: everything.filter((l) => l.status === "responded" || l.status === "called_closed").length,
    };
  }, [leads]);

  if (!isLoggedIn) {
    return (
      <LoginScreen
        accent="blue"
        icon={ShieldCheck}
        title="Agent Workspace"
        subtitle="Call, follow up and update your assigned leads"
        usernameLabel="Agent username"
        username={usernameInput}
        setUsername={setUsernameInput}
        password={passwordInput}
        setPassword={setPasswordInput}
        loading={isAuthenticating}
        error={authError}
        hint="Use the login your Manager or Founder created for you."
        onSubmit={handleLogin}
      />
    );
  }

  return (
    <>
      <Toasts toasts={toasts} />
      <PanelShell
        accent="blue"
        icon={Headphones}
        title="Agent Workspace"
        userName={user?.full_name || user?.username || "Agent"}
        roleLabel={user?.created_by_name ? `Agent • reports to ${user.created_by_name}` : "Agent"}
        actions={<AppHeaderActions alerts={alerts} install={install} />}
        onRefresh={fetchLeads}
        refreshing={isLoading}
        onLogout={() => handleLogout()}
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Hi {(user?.full_name || "there").split(" ")[0]} 👋</h1>
          <p className="text-sm text-slate-500 mt-1">
            {totals.new > 0 ? `You have ${totals.new} new lead${totals.new > 1 ? "s" : ""} waiting for a call.` : "You're all caught up. Nice work!"}
          </p>
        </div>

        <InstallBanner appName="Relux Agent" alerts={alerts} install={install} />

        <Segmented
          accent="blue"
          value={view}
          onChange={setView}
          options={[
            { value: "leads", label: "My leads", icon: Inbox },
            { value: "report", label: "Report", icon: BarChart3 },
          ]}
        />

        {view === "report" ? (
          <ReportView token={agentToken} role="agent" accent="blue" onAuthError={handleSessionEnded} notify={notify} />
        ) : (
        <>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard label="My leads" value={totals.total} icon={Inbox} hint="Assigned to you" />
          <StatCard label="New — call now" value={totals.new} icon={Clock} tone="amber" active={statusFilter === "new"} onClick={() => setStatusFilter("new")} />
          <StatCard label="In progress" value={totals.progress} icon={Zap} tone="blue" active={statusFilter === "in_progress"} onClick={() => setStatusFilter("in_progress")} />
          <StatCard label="Responded / closed" value={totals.done} icon={CheckCircle2} tone="emerald" />
        </div>

        <FollowUpsCard
          token={agentToken}
          refreshKey={`${followUpsVersion}|${alerts.dueCount}`}
          onOpen={(n) => openLeadById({ lead_type: n.lead_type, id: n.lead_id })}
          onAuthError={handleSessionEnded}
          notify={notify}
        />

        <Card className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <Segmented
              accent="blue"
              value={activeTab}
              onChange={(v) => { setActiveTab(v); setStatusFilter("all"); }}
              options={[
                { value: "franchise", label: "Franchise", icon: Building2, count: leads.franchise.length },
                { value: "zero_investment", label: "Zero Investment", icon: Zap, count: leads.zero_investment.length },
                { value: "contact", label: "Contact", icon: MessageSquare, count: leads.contact.length },
              ]}
            />
            <div className="relative lg:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, phone, city…"
                className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
          </div>
          <StatusChips value={statusFilter} onChange={setStatusFilter} counts={statusCounts} />
        </Card>

        <Card className="overflow-hidden">
          {isLoading && all.length === 0 ? (
            <div className="py-16 flex items-center justify-center text-slate-400"><Loader2 className="w-6 h-6 animate-spin" /></div>
          ) : visible.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title={all.length === 0 ? "No leads assigned here yet" : "No leads match this filter"}
              text={all.length === 0 ? "New leads from your manager will show up here." : "Try another status or clear the search."}
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {visible.map((lead) => {
                const name = lead.full_name || lead.name || "N/A";
                return (
                  <li key={lead.id} className="px-4 sm:px-5 py-4 hover:bg-slate-50/70 transition">
                    <div className="flex flex-col md:flex-row md:items-center gap-3">
                      <button type="button" onClick={() => setOpenLead(lead)} className="flex-1 min-w-0 text-left">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900">{name}</span>
                          <StatusBadge status={lead.status} />
                          <span className="text-xs text-slate-400">{timeAgo(lead.created_at)}</span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                          <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{lead.phone}</span>
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{[lead.city, lead.state].filter(Boolean).join(", ") || "—"}</span>
                          {activeTab === "franchise" && lead.franchise_model && <span>Model: {lead.franchise_model}</span>}
                        </div>
                        {lead.response_note && <p className="mt-1.5 text-xs text-slate-600 line-clamp-1">📝 {lead.response_note}</p>}
                      </button>
                      <div className="flex items-center gap-2 shrink-0">
                        <a href={`tel:${lead.phone}`} className="p-2.5 rounded-xl border border-slate-200 text-emerald-700 hover:bg-emerald-50" title="Call" aria-label={`Call ${name}`}>
                          <Phone className="w-4 h-4" />
                        </a>
                        <a href={whatsappLink(lead.phone)} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-xl border border-slate-200 text-green-700 hover:bg-green-50" title="WhatsApp" aria-label={`WhatsApp ${name}`}>
                          <MessageCircle className="w-4 h-4" />
                        </a>
                        <a href={`mailto:${lead.email}`} className="p-2.5 rounded-xl border border-slate-200 text-blue-700 hover:bg-blue-50" title="Email" aria-label={`Email ${name}`}>
                          <Mail className="w-4 h-4" />
                        </a>
                        <button type="button" onClick={() => setOpenLead(lead)} className="px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1">
                          Update <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
        </>
        )}
      </PanelShell>

      <LeadDrawer
        lead={openLead}
        leadType={activeTab}
        accent="blue"
        token={agentToken}
        apiBase="/api/agent"
        onClose={() => setOpenLead(null)}
        onSaved={(updated) => {
          setLeads((prev) => ({ ...prev, [activeTab]: prev[activeTab].map((l) => (l.id === updated.id ? { ...l, ...updated } : l)) }));
          setOpenLead((cur: any) => (cur ? { ...cur, ...updated } : cur));
          setFollowUpsVersion((v) => v + 1);
        }}
        onAuthError={handleSessionEnded}
        notify={notify}
      />
    </>
  );
}
