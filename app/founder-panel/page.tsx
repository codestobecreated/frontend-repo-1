"use client";

import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, 
  Lock, 
  Activity, 
  Users, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  RefreshCw, 
  LogOut, 
  BarChart3, 
  Layers, 
  FileText,
  TrendingUp,
  Sparkles,
  MapPin,
  Building2,
  Zap,
  Target,
  Award,
  Globe,
  UserCheck,
  Trash2,
  UserX,
  Eye,
  EyeOff,
  ChevronRight,
  ArrowLeft,
  Filter,
  X,
  UserPlus,
  Shield,
  Edit2,
  UserCog,
  Mail,
  Phone,
  Briefcase,
  Calendar,
  ChevronDown,
  ChevronUp,
  Percent,
  Compass,
  Navigation
} from "lucide-react";
import { BASE_URL } from "@/app/ui/baceurl";
import { panelFetch, panelLogin, PanelAuthError, sessionEndMessage, useSessionWatch } from "@/app/ui/panel/api";
import { AccountFormModal, BinDialog, ConvertRoleButton, TeamAccount, TeamDirectory, useTeamAccounts } from "@/app/ui/panel/TeamManagement";
import { ACCENT, initials, LoginScreen, Toasts } from "@/app/ui/panel/kit";
import { ReportView } from "@/app/ui/panel/Report";
import { AppHeaderActions, InstallBanner, useInstallPrompt, usePanelAlerts, useServiceWorker } from "@/app/ui/panel/pwa";

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

export default function FounderPanel() {
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authToken, setAuthToken] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  
  // Dashboard view mode
  const [viewMode, setViewMode] = useState<"overview" | "reports" | "monitoring" | "agent_stats" | "audit_logs" | "team">("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [agentFilter, setAgentFilter] = useState("all");

  // Removed Agents state (soft-hide in performance matrix, preserves all lead/log data)
  const [showRemovedList, setShowRemovedList] = useState(false);

  // Drill-down Explorer state (generalized from unassigned to all types)
  const [activeLeadExplorer, setActiveLeadExplorer] = useState<"all" | "unattended" | "assigned" | "closed" | null>(null);
  const [selectedExplorerState, setSelectedExplorerState] = useState<string>("all");
  const [selectedExplorerCity, setSelectedExplorerCity] = useState<string>("all");
  const [explorerSearchQuery, setExplorerSearchQuery] = useState<string>("");

  // Team account dialogs (create / edit / move to bin)
  const [showManagerModal, setShowManagerModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<TeamAccount | null>(null);
  const [convertRole, setConvertRole] = useState<"manager" | "agent" | undefined>(undefined);
  const [binTarget, setBinTarget] = useState<TeamAccount | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Manager Hierarchy & Month/Year Performance Filter States
  const [selectedHierarchyYear, setSelectedHierarchyYear] = useState<string>("all");
  const [selectedHierarchyMonth, setSelectedHierarchyMonth] = useState<string>("all");
  const [expandedManagers, setExpandedManagers] = useState<Record<string, boolean>>({});
  const [teamSubView, setTeamSubView] = useState<"hierarchy" | "directory">("hierarchy");

  // Selected Agent for Right Slide Drawer
  const [activeDrawerAgent, setActiveDrawerAgent] = useState<string | null>(null);
  const [drawerSelectedState, setDrawerSelectedState] = useState<string>("all");
  const [drawerSelectedCity, setDrawerSelectedCity] = useState<string>("all");
  const [drawerSearchQuery, setDrawerSearchQuery] = useState<string>("");
  const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);

  // Monitoring data
  const [monitoringData, setMonitoringData] = useState<{
    executive_overview: any;
    top_states: any[];
    top_cities: any[];
    top_models: any[];
    activity_logs: any[];
    leads_monitoring: any[];
    agent_performance: any[];
  }>({
    executive_overview: {},
    top_states: [],
    top_cities: [],
    top_models: [],
    activity_logs: [],
    leads_monitoring: [],
    agent_performance: [],
  });

  const [isLoading, setIsLoading] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const handleLogout = (message?: string) => {
    localStorage.removeItem("relux_founder_token");
    localStorage.removeItem("relux_founder_username");
    setAuthToken("");
    setIsAuthenticated(false);
    if (message) setAuthError(message);
    else showToast("Logged out of Founder Control Panel.", "info");
  };

  // Backend ended the session (expired, password changed, account blocked)
  const handleSessionEnded = (err: PanelAuthError) => {
    handleLogout(sessionEndMessage(err.code, err.message));
  };

  const team = useTeamAccounts(isAuthenticated ? authToken : "", handleSessionEnded, showToast);
  useSessionWatch(isAuthenticated ? authToken : "", handleSessionEnded);

  // Installable app + notifications / icon badge (new leads anywhere, founder's due follow-ups)
  const swReg = useServiceWorker("/founder-panel");
  const install = useInstallPrompt();
  const alerts = usePanelAlerts({
    token: isAuthenticated ? authToken : "",
    storageKey: "founder",
    panelPath: "/founder-panel",
    registration: swReg,
    onOpenLead: () => setViewMode("monitoring"),
    onNewLeads: () => fetchFounderData(),
  });
  const dbManagersList: TeamAccount[] = team.active;
  const refreshTeam = () => {
    team.reload();
    fetchFounderData();
  };

  useEffect(() => {
    const savedToken = localStorage.getItem("relux_founder_token");
    if (savedToken) {
      // Re-check the saved session with the backend before showing the dashboard
      panelFetch("/api/auth/me/", savedToken)
        .then(() => {
          setAuthToken(savedToken);
          setIsAuthenticated(true);
        })
        .catch((err) => {
          if (err instanceof PanelAuthError) {
            localStorage.removeItem("relux_founder_token");
            setAuthError(sessionEndMessage(err.code, err.message));
            return;
          }
          // Server briefly unreachable: keep the login; the next calls retry and 401s still log out
          setAuthToken(savedToken);
          setIsAuthenticated(true);
        });
    }
  }, []);

  // Removed agents = accounts in the bin (stored in the database, same list on every device)
  const removedAgents: string[] = team.binned.map((a) => a.username);
  const findAccount = (name: string) =>
    [...team.active, ...team.binned].find(
      (a) => a.username.toLowerCase() === name.toLowerCase() || (a.full_name || "").toLowerCase() === name.toLowerCase()
    );

  const handleRemoveAgent = (agentName: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const acc = findAccount(agentName);
    if (acc) setBinTarget(acc);
    else showToast(`"${agentName}" has no login account (old assignment name). Reassign its leads from the Lead Access tab.`, "info");
  };

  const handleRestoreAgent = async (username: string) => {
    const acc = team.binned.find((a) => a.username === username);
    if (!acc) return;
    try {
      await panelFetch(`/api/admin/agents/${acc.id}/restore/`, authToken, { method: "POST", body: {} });
      showToast(`@${username} restored with all leads.`, "success");
      refreshTeam();
    } catch (err: any) {
      if (err instanceof PanelAuthError) handleSessionEnded(err);
      else showToast(err?.message || "Could not restore.", "error");
    }
  };

  // Explorer leads
  const explorerLeads = (monitoringData.leads_monitoring || []).filter((lead: any) => {
    if (activeLeadExplorer === "unattended") return lead.status === "new" || lead.assigned_to === "Unassigned";
    if (activeLeadExplorer === "assigned") return lead.assigned_to !== "Unassigned" && lead.status !== "new";
    if (activeLeadExplorer === "closed") return lead.status === "called_closed";
    return true; // "all"
  });

  // State breakdown for explorer leads
  const explorerStateCounts: { [state: string]: number } = {};
  explorerLeads.forEach((lead: any) => {
    const st = lead.state || "Not Specified";
    explorerStateCounts[st] = (explorerStateCounts[st] || 0) + 1;
  });

  // City breakdown for explorer leads
  const explorerCityCounts: { [city: string]: number } = {};
  explorerLeads.forEach((lead: any) => {
    if (selectedExplorerState === "all" || (lead.state || "Not Specified") === selectedExplorerState) {
      const ct = lead.city || "Not Specified";
      explorerCityCounts[ct] = (explorerCityCounts[ct] || 0) + 1;
    }
  });

  // Filtered explorer leads list
  const filteredExplorerLeads = explorerLeads.filter((lead: any) => {
    const matchesState = selectedExplorerState === "all" || (lead.state || "Not Specified") === selectedExplorerState;
    const matchesCity = selectedExplorerCity === "all" || (lead.city || "Not Specified") === selectedExplorerCity;
    const matchesSearch = !explorerSearchQuery ||
      lead.name?.toLowerCase().includes(explorerSearchQuery.toLowerCase()) ||
      lead.email?.toLowerCase().includes(explorerSearchQuery.toLowerCase()) ||
      lead.phone?.includes(explorerSearchQuery) ||
      lead.city?.toLowerCase().includes(explorerSearchQuery.toLowerCase()) ||
      lead.state?.toLowerCase().includes(explorerSearchQuery.toLowerCase()) ||
      lead.type?.toLowerCase().includes(explorerSearchQuery.toLowerCase());
    return matchesState && matchesCity && matchesSearch;
  });

  // All leads assigned to activeDrawerAgent
  const drawerAgentLeads = activeDrawerAgent
    ? (monitoringData.leads_monitoring || []).filter((lead: any) => {
        if (!lead.assigned_to) return false;
        const target = activeDrawerAgent.toLowerCase();
        const assigned = lead.assigned_to.toLowerCase();
        return assigned === target || assigned.includes(target);
      })
    : [];

  // State breakdown for this agent's leads
  const drawerStateCounts: { [state: string]: number } = {};
  drawerAgentLeads.forEach((lead: any) => {
    const st = lead.state || "Not Specified";
    drawerStateCounts[st] = (drawerStateCounts[st] || 0) + 1;
  });

  // City breakdown for this agent's leads
  const drawerCityCounts: { [city: string]: number } = {};
  drawerAgentLeads.forEach((lead: any) => {
    if (drawerSelectedState === "all" || (lead.state || "Not Specified") === drawerSelectedState) {
      const ct = lead.city || "Not Specified";
      drawerCityCounts[ct] = (drawerCityCounts[ct] || 0) + 1;
    }
  });

  // Filtered leads inside the drawer
  const filteredDrawerLeads = drawerAgentLeads.filter((lead: any) => {
    const matchesState = drawerSelectedState === "all" || (lead.state || "Not Specified") === drawerSelectedState;
    const matchesCity = drawerSelectedCity === "all" || (lead.city || "Not Specified") === drawerSelectedCity;
    const matchesSearch = !drawerSearchQuery ||
      lead.name?.toLowerCase().includes(drawerSearchQuery.toLowerCase()) ||
      lead.email?.toLowerCase().includes(drawerSearchQuery.toLowerCase()) ||
      lead.phone?.includes(drawerSearchQuery) ||
      lead.city?.toLowerCase().includes(drawerSearchQuery.toLowerCase()) ||
      lead.state?.toLowerCase().includes(drawerSearchQuery.toLowerCase()) ||
      lead.type?.toLowerCase().includes(drawerSearchQuery.toLowerCase());
    return matchesState && matchesCity && matchesSearch;
  });

  useEffect(() => {
    if (isAuthenticated && authToken) {
      fetchFounderData();
    }
  }, [isAuthenticated, authToken]);

  const handleFounderLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const p = passwordInput.trim();
    if (!p) {
      setAuthError("Enter the founder password.");
      return;
    }
    setIsLoggingIn(true);
    try {
      const data = await panelLogin("founder", "", p);
      localStorage.setItem("relux_founder_token", data.token);
      localStorage.setItem("relux_founder_username", data.user.username);
      setAuthToken(data.token);
      setIsAuthenticated(true);
      setPasswordInput("");
      showToast(`Welcome, ${data.user.full_name || data.user.username}.`, "success");
    } catch (err: any) {
      setAuthError(err?.message || "Login failed.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const fetchFounderData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/founder/monitoring/`, {
        headers: {
          "X-Admin-Token": authToken,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setMonitoringData(data);
      } else {
        if (response.status === 401) {
          const data = await response.json().catch(() => ({}));
          handleLogout(sessionEndMessage(data.code || "", data.error || "Session expired. Please login again."));
        } else {
          showToast("Failed to fetch monitoring data.", "error");
        }
      }
    } catch (err) {
      console.error("Error fetching founder data:", err);
      showToast("Network error fetching audit data.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const startEditAccount = (acc: TeamAccount) => {
    setConvertRole(undefined);
    setEditingAccount(acc);
    setShowManagerModal(true);
  };

  // Same edit form, opened with the other role picked (agent -> manager, manager -> agent)
  const startConvertAccount = (acc: TeamAccount) => {
    setConvertRole(acc.role === "agent" ? "manager" : "agent");
    setEditingAccount(acc);
    setShowManagerModal(true);
  };

  // Hierarchy cards call this; accounts are never hard-deleted from there, they go to the bin
  const handleDeleteAccount = (id: number, _username: string) => {
    const acc = team.active.find((a) => a.id === id);
    if (acc) setBinTarget(acc);
  };

  const allManagersList = dbManagersList.filter((a: any) => a.role === "manager");
  const allAgentsList = dbManagersList.filter((a: any) => a.role === "agent" || !a.role);

  // Toggle manager team expansion
  const toggleManagerExpanded = (managerKey: string) => {
    setExpandedManagers((prev) => ({
      ...prev,
      [managerKey]: !prev[managerKey],
    }));
  };

  // Available Years extracted from leads
  const availableYears: string[] = Array.from(
    new Set(
      (monitoringData.leads_monitoring || [])
        .map((l: any) => l.created_at ? new Date(l.created_at).getFullYear().toString() : null)
        .filter((y): y is string => Boolean(y))
    )
  ).sort().reverse();

  const monthsList = [
    { value: "01", label: "January" },
    { value: "02", label: "February" },
    { value: "03", label: "March" },
    { value: "04", label: "April" },
    { value: "05", label: "May" },
    { value: "06", label: "June" },
    { value: "07", label: "July" },
    { value: "08", label: "August" },
    { value: "09", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
  ];

  // Filter leads by selected hierarchy month and year
  const periodLeads = (monitoringData.leads_monitoring || []).filter((lead: any) => {
    if (!lead.created_at) return true;
    const d = new Date(lead.created_at);
    if (isNaN(d.getTime())) return true;
    
    const leadYear = d.getFullYear().toString();
    const leadMonth = (d.getMonth() + 1).toString().padStart(2, "0");

    if (selectedHierarchyYear !== "all" && leadYear !== selectedHierarchyYear) return false;
    if (selectedHierarchyMonth !== "all" && leadMonth !== selectedHierarchyMonth) return false;
    return true;
  });

  // Calculate stats for any single agent account
  const computeAgentStats = (agent: any) => {
    const leads = periodLeads.filter((l: any) => {
      const matchUsername = agent.username && l.assigned_to && l.assigned_to.toLowerCase() === agent.username.toLowerCase();
      const matchFullName = agent.full_name && l.assigned_to && l.assigned_to.toLowerCase() === agent.full_name.toLowerCase();
      return matchUsername || matchFullName;
    });

    const totalAssigned = leads.length;
    const closed = leads.filter((l: any) => l.status === "responded" || l.status === "called_closed").length;
    const inProgress = leads.filter((l: any) => l.status === "in_progress").length;
    const unattended = leads.filter((l: any) => l.status === "new").length;
    const conversionRate = totalAssigned > 0 ? Math.round((closed / totalAssigned) * 100) : 0;

    return {
      totalAssigned,
      closed,
      inProgress,
      unattended,
      conversionRate,
      leads,
    };
  };

  // Build Manager Hierarchy with dynamic month/year stats
  const managerHierarchy = allManagersList.map((mgr: any) => {
    // Agents under this manager
    const agents = allAgentsList.filter((a: any) => {
      if (a.created_by && a.created_by === mgr.id) return true;
      if (a.created_by_username && a.created_by_username.toLowerCase() === mgr.username.toLowerCase()) return true;
      if (a.created_by_name && a.created_by_name.toLowerCase() === mgr.full_name.toLowerCase()) return true;
      return false;
    });

    const agentsWithStats = agents.map((agent: any) => ({
      ...agent,
      stats: computeAgentStats(agent),
    }));

    const teamAssigned = agentsWithStats.reduce((sum, a) => sum + a.stats.totalAssigned, 0);
    const teamClosed = agentsWithStats.reduce((sum, a) => sum + a.stats.closed, 0);
    const teamPending = agentsWithStats.reduce((sum, a) => sum + a.stats.unattended + a.stats.inProgress, 0);
    const teamConversionRate = teamAssigned > 0 ? Math.round((teamClosed / teamAssigned) * 100) : 0;

    return {
      manager: mgr,
      agentCount: agents.length,
      agents: agentsWithStats,
      teamAssigned,
      teamClosed,
      teamPending,
      teamConversionRate,
    };
  });

  // Direct / Unlinked Agents (created by founder or without manager)
  const unlinkedAgents = allAgentsList
    .filter((a: any) => !managerHierarchy.some((mh) => mh.agents.some((ag: any) => ag.id === a.id)))
    .map((agent: any) => ({
      ...agent,
      stats: computeAgentStats(agent),
    }));

  const totalPeriodAssignedLeads = managerHierarchy.reduce((sum, mh) => sum + mh.teamAssigned, 0) + unlinkedAgents.reduce((sum, ua) => sum + ua.stats.totalAssigned, 0);
  const totalPeriodClosedLeads = managerHierarchy.reduce((sum, mh) => sum + mh.teamClosed, 0) + unlinkedAgents.reduce((sum, ua) => sum + ua.stats.closed, 0);
  const totalPeriodConversionRate = totalPeriodAssignedLeads > 0 ? Math.round((totalPeriodClosedLeads / totalPeriodAssignedLeads) * 100) : 0;

  const ov = monitoringData.executive_overview || {};

  // Filter leads based on search query and agent selection
  const filteredLeads = (monitoringData.leads_monitoring || []).filter((lead) => {
    const matchesAgent = agentFilter === "all" || lead.assigned_to === agentFilter;
    const matchesSearch = !searchQuery || 
      lead.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.phone?.includes(searchQuery) ||
      lead.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.type?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesAgent && matchesSearch;
  });

  if (!isAuthenticated) {
    return (
      <LoginScreen
        accent="purple"
        icon={ShieldAlert}
        title="Founder Command Center"
        subtitle="All leads, managers, agents and history in one place"
        passwordOnly
        password={passwordInput}
        setPassword={setPasswordInput}
        loading={isLoggingIn}
        error={authError}
        onSubmit={handleFounderLogin}
      />
    );
  }

  return (
    <div className="-mt-24 min-h-screen bg-slate-50 text-slate-900 font-sans pb-16">
      <Toasts toasts={toasts} />

      {/* Top bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${ACCENT.purple.iconBox}`}>
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 leading-tight truncate">Founder Command Center</p>
              <p className="text-[11px] text-slate-500 leading-tight truncate">Relux Electric • All India</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <AppHeaderActions alerts={alerts} install={install} />
            <button
              onClick={() => { setViewMode("team"); setTeamSubView("directory"); team.reload(); }}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold"
              title="Create or manage managers & agents"
            >
              <UserPlus className="w-4 h-4" />
              <span>Manage Team</span>
            </button>
            <button
              id="refresh-founder-btn"
              onClick={() => { fetchFounderData(); team.reload(); }}
              className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
              title="Refresh"
              aria-label="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>
            <div className="hidden sm:flex items-center gap-2 pl-2 ml-1 border-l border-slate-200">
              <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border ${ACCENT.purple.soft}`}>
                {initials(localStorage.getItem("relux_founder_username") || "Founder")}
              </span>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-slate-900">{localStorage.getItem("relux_founder_username") || "Founder"}</p>
                <p className="text-[11px] text-slate-500">Founder</p>
              </div>
            </div>
            <button
              id="founder-logout-btn"
              onClick={() => handleLogout()}
              className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
              title="Log out"
              aria-label="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <InstallBanner appName="Relux Founder" alerts={alerts} install={install} />

        {/* View Mode Navigation Tabs */}
        <div className="flex flex-wrap border-b border-slate-200 gap-x-6 gap-y-2 text-sm font-semibold">
          <button
            id="tab-founder-overview"
            onClick={() => setViewMode("overview")}
            className={`pb-4 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${
              viewMode === "overview"
                ? "border-purple-500 text-purple-600"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Overview</span>
          </button>

          <button
            id="tab-founder-monitoring"
            onClick={() => setViewMode("monitoring")}
            className={`pb-4 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${
              viewMode === "monitoring"
                ? "border-purple-500 text-purple-600"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>All Leads ({monitoringData.leads_monitoring?.length || 0})</span>
          </button>

          <button
            id="tab-founder-performance"
            onClick={() => setViewMode("agent_stats")}
            className={`pb-4 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${
              viewMode === "agent_stats"
                ? "border-purple-500 text-purple-600"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Agent Performance</span>
          </button>

          <button
            id="tab-founder-team"
            onClick={() => { setViewMode("team"); team.reload(); }}
            className={`pb-4 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${
              viewMode === "team"
                ? "border-purple-500 text-purple-600"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Team ({team.active.length})</span>
          </button>

          <button
            id="tab-founder-reports"
            onClick={() => setViewMode("reports")}
            className={`pb-4 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${
              viewMode === "reports"
                ? "border-purple-500 text-purple-600"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Reports &amp; Monitoring</span>
          </button>

          <button
            id="tab-founder-audit"
            onClick={() => setViewMode("audit_logs")}
            className={`pb-4 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${
              viewMode === "audit_logs"
                ? "border-purple-500 text-purple-600"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>History Log ({monitoringData.activity_logs?.length || 0})</span>
          </button>
        </div>

        {/* ── VIEW 1: Executive Overview KPI Dashboard ── */}
        {viewMode === "overview" && (
          <div className="space-y-8">

            {/* Main KPI Cards Row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <div 
                onClick={() => {
                  setViewMode("agent_stats");
                  setActiveLeadExplorer("all");
                }}
                className="bg-white border border-slate-200 rounded-2xl p-5 col-span-1 cursor-pointer hover:border-slate-500/50 hover:bg-slate-50 transition-all group"
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Total Leads</p>
                <p className="text-3xl font-extrabold text-slate-900">{ov.total_leads ?? "—"}</p>
                <p className="text-[11px] text-slate-500 mt-1 group-hover:text-slate-900 transition-colors flex items-center gap-1">
                  <span>Inspect Breakdown</span>
                  <ChevronRight className="w-3 h-3" />
                </p>
              </div>
              <div 
                onClick={() => {
                  setViewMode("agent_stats");
                  setActiveLeadExplorer("unattended");
                }}
                className="bg-white border border-slate-200 rounded-2xl p-5 col-span-1 cursor-pointer hover:border-amber-500/50 hover:bg-slate-50 transition-all group"
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600 mb-1">Unattended</p>
                <p className="text-3xl font-extrabold text-amber-600">{ov.unattended_count ?? "—"}</p>
                <p className="text-[11px] text-slate-500 mt-1 group-hover:text-amber-700 transition-colors flex items-center gap-1">
                  <span>Inspect Breakdown</span>
                  <ChevronRight className="w-3 h-3" />
                </p>
              </div>
              <div 
                onClick={() => {
                  setViewMode("agent_stats");
                  setActiveLeadExplorer("assigned");
                }}
                className="bg-white border border-slate-200 rounded-2xl p-5 col-span-1 cursor-pointer hover:border-blue-500/50 hover:bg-slate-50 transition-all group"
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600 mb-1">Assigned</p>
                <p className="text-3xl font-extrabold text-blue-600">{ov.assigned_count ?? "—"}</p>
                <p className="text-[11px] text-slate-500 mt-1 group-hover:text-blue-700 transition-colors flex items-center gap-1">
                  <span>Inspect Breakdown</span>
                  <ChevronRight className="w-3 h-3" />
                </p>
              </div>
              <div 
                onClick={() => {
                  setViewMode("agent_stats");
                  setActiveLeadExplorer("closed");
                }}
                className="bg-white border border-slate-200 rounded-2xl p-5 col-span-1 cursor-pointer hover:border-emerald-500/50 hover:bg-slate-50 transition-all group"
              >
                {/* closed_count = responded + called & closed (Reports shows the two separately) */}
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 mb-1">Responded / Closed</p>
                <p className="text-3xl font-extrabold text-emerald-600">{ov.closed_count ?? "—"}</p>
                <p className="text-[11px] text-slate-500 mt-1 group-hover:text-emerald-700 transition-colors flex items-center gap-1">
                  <span>Inspect Breakdown</span>
                  <ChevronRight className="w-3 h-3" />
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 col-span-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-purple-600 mb-1">Avg SLA</p>
                <p className="text-3xl font-extrabold text-purple-600">{ov.avg_sla_hours ?? "—"}</p>
                <p className="text-[11px] text-slate-500 mt-1">hrs avg response time</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 col-span-1">
                {/* Active agent accounts from the team list; the second line is how many of them have leads */}
                <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-1">Agents Active</p>
                <p className="text-3xl font-extrabold text-indigo-600">{dbManagersList.filter((a) => a.role === "agent" && a.is_active).length}</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  {(monitoringData.agent_performance || []).filter((a: any) => a.agent_name !== "Unassigned").length} with assigned leads
                </p>
              </div>
            </div>

            {/* Leaderboards Row: Top States, Top Cities */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Top States Demand Leaderboard */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                  <div className="w-8 h-8 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-center justify-center text-emerald-600">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Top States by Demand</h3>
                    <p className="text-[11px] text-slate-500">Franchise lead concentration</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {(monitoringData.top_states || []).slice(0, 8).map((s: any, i) => (
                    <div key={s.state} className="flex items-center gap-3">
                      <span className={`text-[11px] font-extrabold w-5 text-right ${i === 0 ? "text-amber-600" : i === 1 ? "text-slate-700" : i === 2 ? "text-orange-600" : "text-slate-500"}`}>
                        #{i + 1}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold text-slate-900">{s.state}</span>
                          <span className="text-xs font-bold text-emerald-600">{s.count}</span>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500/60 rounded-full"
                            style={{ width: `${Math.min(100, (s.count / ((monitoringData.top_states[0]?.count || 1))) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                  {(monitoringData.top_states || []).length === 0 && (
                    <p className="text-xs text-slate-500 text-center py-4">Loading state demand data...</p>
                  )}
                </div>
              </div>

              {/* Top Cities Demand Leaderboard */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                  <div className="w-8 h-8 bg-blue-500/10 border border-blue-500/30 rounded-lg flex items-center justify-center text-blue-600">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Top Cities by Demand</h3>
                    <p className="text-[11px] text-slate-500">Highest enquiry volume cities</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {(monitoringData.top_cities || []).slice(0, 8).map((c: any, i) => (
                    <div key={c.city} className="flex items-center gap-3">
                      <span className={`text-[11px] font-extrabold w-5 text-right ${i === 0 ? "text-amber-600" : i === 1 ? "text-slate-700" : i === 2 ? "text-orange-600" : "text-slate-500"}`}>
                        #{i + 1}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold text-slate-900">{c.city}</span>
                          <span className="text-xs font-bold text-blue-600">{c.count}</span>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500/60 rounded-full"
                            style={{ width: `${Math.min(100, (c.count / ((monitoringData.top_cities[0]?.count || 1))) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                  {(monitoringData.top_cities || []).length === 0 && (
                    <p className="text-xs text-slate-500 text-center py-4">Loading city demand data...</p>
                  )}
                </div>
              </div>

              {/* Franchise Model Distribution */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                  <div className="w-8 h-8 bg-purple-500/10 border border-purple-500/30 rounded-lg flex items-center justify-center text-purple-600">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Franchise Model Demand</h3>
                    <p className="text-[11px] text-slate-500">Enquiries by franchise model type</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {(monitoringData.top_models || []).slice(0, 8).map((m: any, i) => (
                    <div key={m.model} className="flex items-center gap-3">
                      <span className="text-[11px] font-extrabold w-5 text-right text-slate-500">#{i + 1}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold text-slate-900 truncate max-w-30">{m.model || "Not Specified"}</span>
                          <span className="text-xs font-bold text-purple-600">{m.count}</span>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-purple-500/60 rounded-full"
                            style={{ width: `${Math.min(100, (m.count / ((monitoringData.top_models[0]?.count || 1))) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                  {(monitoringData.top_models || []).length === 0 && (
                    <p className="text-xs text-slate-500 text-center py-4">Loading model demand data...</p>
                  )}
                </div>
              </div>
            </div>

            {/* Recent Audit Activity Quick Feed */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-center justify-center text-amber-600">
                    <Activity className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">Recent System Activity (Last 10)</h3>
                </div>
                <button
                  onClick={() => setViewMode("audit_logs")}
                  className="text-xs text-purple-600 hover:text-purple-700 font-semibold"
                >
                  View All Logs →
                </button>
              </div>
              <div className="space-y-2 font-mono text-xs max-h-64 overflow-y-auto">
                {(monitoringData.activity_logs || []).slice(0, 10).map((log: any) => (
                  <div key={log.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-start gap-3">
                    <Activity className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                    <div className="flex-1 flex items-center justify-between gap-4">
                      <p className="text-slate-900 font-sans text-[11px]">
                        <span className="text-purple-700 font-semibold">{log.performed_by}</span>
                        {" → "}
                        <span className="text-amber-600">[{log.enquiry_type?.toUpperCase()} #{log.enquiry_id}]</span>
                        {" "}{log.action?.replace("_", " ")}
                      </p>
                      <span className="text-slate-500 text-[10px] shrink-0">{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
                {(monitoringData.activity_logs || []).length === 0 && (
                  <p className="text-xs text-slate-500 text-center py-6">No audit activity yet. Assign & update leads to generate logs.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── VIEW 2: Comprehensive Lead Access & Timestamps Monitoring ── */}
        {viewMode === "monitoring" && (
          <div className="space-y-4">
            
            {/* Filter Bar */}
            <div className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 w-full md:w-auto">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Filter Agent:</span>
                <select
                  id="founder-agent-filter"
                  value={agentFilter}
                  onChange={(e) => setAgentFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-purple-500"
                >
                  <option value="all">All Agents & Unassigned</option>
                  {(monitoringData.agent_performance || [])
                    .filter((ag: any) => ag.agent_name !== "Unassigned")
                    .map((ag: any) => (
                      <option key={ag.agent_name} value={ag.agent_name}>{ag.agent_name}</option>
                    ))}
                </select>
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="founder-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, phone, city, type..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                />
              </div>

              <span className="text-xs font-bold text-slate-500">{filteredLeads.length} leads shown</span>
            </div>

            {/* Monitoring Table */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="p-4">Type / Client</th>
                      <th className="p-4">Assigned Agent</th>
                      <th className="p-4">Created At</th>
                      <th className="p-4">Assigned At</th>
                      <th className="p-4">Responded At</th>
                      <th className="p-4">SLA (hrs)</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Response Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {isLoading ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-500">
                          <RefreshCw className="w-6 h-6 animate-spin text-purple-600 mx-auto mb-2" />
                          Loading audit monitoring list...
                        </td>
                      </tr>
                    ) : filteredLeads.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-500">
                          No leads matching monitoring filters.
                        </td>
                      </tr>
                    ) : (
                      filteredLeads.map((lead, idx) => (
                        <tr key={`${lead.type}-${lead.id}-${idx}`} className="hover:bg-slate-50 transition-colors">
                          <td className="p-4 space-y-0.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 block">{lead.type}</span>
                            <span className="font-bold text-slate-900 block">{lead.name}</span>
                            <span className="text-slate-500 text-[11px] block">{lead.phone} • {lead.city}</span>
                          </td>
                          <td className="p-4">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                              lead.assigned_to === "Unassigned"
                                ? "bg-slate-100 text-slate-500"
                                : "bg-purple-500/10 text-purple-700 border border-purple-500/20"
                            }`}>
                              {lead.assigned_to}
                            </span>
                            {(lead.assignee_status === "bin" || lead.assignee_status === "inactive") && (
                              <span className="ml-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/15 text-rose-700 border border-rose-500/30">
                                {lead.assignee_status === "bin" ? "In Bin" : "Deactivated"}
                              </span>
                            )}
                          </td>
                          <td className="p-4 text-slate-700 text-[11px]">
                            {lead.created_at ? new Date(lead.created_at).toLocaleString() : "N/A"}
                          </td>
                          <td className="p-4 text-slate-700 text-[11px]">
                            {lead.assigned_at ? new Date(lead.assigned_at).toLocaleString() : <span className="text-amber-600 italic">Pending</span>}
                          </td>
                          <td className="p-4 text-slate-700 text-[11px]">
                            {lead.responded_at ? new Date(lead.responded_at).toLocaleString() : <span className="text-slate-500 italic">Open</span>}
                          </td>
                          <td className="p-4">
                            {lead.sla_hours !== null ? (
                              <span className="font-mono font-semibold text-emerald-600">{lead.sla_hours} hrs</span>
                            ) : (
                              <span className="text-slate-500 italic">In Progress</span>
                            )}
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                              lead.status === "new"
                                ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                                : lead.status === "in_progress"
                                ? "bg-blue-500/10 text-blue-600 border-blue-500/30"
                                : lead.status === "responded"
                                ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                                : "bg-purple-500/10 text-purple-600 border-purple-500/30"
                            }`}>
                              {lead.status === "new" ? "Unattended" : lead.status.replace("_", " ")}
                            </span>
                          </td>
                          <td className="p-4 text-[11px] text-slate-500">
                            {lead.note ? (
                              <div
                                onClick={() => setExpandedNoteId(expandedNoteId === `${lead.type}-${lead.id}` ? null : `${lead.type}-${lead.id}`)}
                                className={`cursor-pointer transition-colors ${
                                  expandedNoteId === `${lead.type}-${lead.id}`
                                    ? "whitespace-pre-wrap min-w-62.5 text-slate-700"
                                    : "max-w-50 truncate hover:text-slate-900"
                                }`}
                                title={expandedNoteId === `${lead.type}-${lead.id}` ? "Click to collapse" : "Click to read full note"}
                              >
                                {lead.note}
                              </div>
                            ) : (
                              "-"
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── VIEW 3: Agent Performance Matrix & Unassigned Lead Explorer ── */}
        {viewMode === "agent_stats" && (
          <div className="space-y-6">

            {activeLeadExplorer !== null ? (
              /* ── DRILL-DOWN: Leads State & City Explorer ── */
              <div className="space-y-6">
                
                {/* Header & Controls */}
                <div className="bg-white border border-slate-200 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setActiveLeadExplorer(null)}
                      className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl border border-slate-300 transition-colors flex items-center gap-2 text-xs font-bold shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to Performance Matrix</span>
                    </button>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 flex-wrap">
                        {activeLeadExplorer === "unattended" ? "Unattended" : activeLeadExplorer === "assigned" ? "Assigned" : activeLeadExplorer === "closed" ? "Closed" : "All"} Leads Explorer
                        <span className="px-2.5 py-0.5 text-xs bg-amber-500/10 border border-amber-500/30 text-amber-600 font-extrabold rounded-full">
                          {explorerLeads.length} Total
                        </span>
                      </h2>
                      <p className="text-xs text-slate-500">Click state or city badges below to filter user enquiry data</p>
                    </div>
                  </div>

                  {/* Search Bar for Explorer */}
                  <div className="relative w-full md:w-72">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      id="explorer-search"
                      type="text"
                      value={explorerSearchQuery}
                      onChange={(e) => setExplorerSearchQuery(e.target.value)}
                      placeholder="Filter by name, phone, city..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* State & City Breakdown Pills Panel */}
                <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-5 shadow-xl">
                  
                  {/* State Filter Badges */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
                        <Globe className="w-4 h-4 text-emerald-600" />
                        <span>Filter by State ({Object.keys(explorerStateCounts).length} States):</span>
                      </div>
                      {selectedExplorerState !== "all" && (
                        <button
                          onClick={() => {
                            setSelectedExplorerState("all");
                            setSelectedExplorerCity("all");
                          }}
                          className="text-xs text-amber-600 hover:text-amber-700 font-semibold"
                        >
                          Clear Filter (Show All {explorerLeads.length})
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          setSelectedExplorerState("all");
                          setSelectedExplorerCity("all");
                        }}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-2 ${
                          selectedExplorerState === "all"
                            ? "bg-amber-500 border-amber-400 text-slate-950 font-extrabold shadow-lg shadow-amber-500/20"
                            : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
                        }`}
                      >
                        <span>All States</span>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                          selectedExplorerState === "all" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"
                        }`}>
                          {explorerLeads.length}
                        </span>
                      </button>

                      {Object.entries(explorerStateCounts)
                        .sort((a, b) => b[1] - a[1])
                        .map(([stateName, count]) => {
                          const isSelected = selectedExplorerState === stateName;
                          return (
                            <button
                              key={stateName}
                              onClick={() => {
                                setSelectedExplorerState(stateName);
                                setSelectedExplorerCity("all");
                              }}
                              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-2.5 ${
                                isSelected
                                  ? "bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-600/30 scale-[1.02]"
                                  : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-200 hover:border-slate-300 hover:text-slate-900"
                              }`}
                            >
                              <span>{stateName}</span>
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                                isSelected ? "bg-white/20 text-slate-900" : "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                              }`}>
                                {count}
                              </span>
                            </button>
                          );
                        })}
                    </div>
                  </div>

                  {/* City Filter Badges */}
                  {Object.keys(explorerCityCounts).length > 0 && (
                    <div className="pt-4 border-t border-slate-200 space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                        <MapPin className="w-3.5 h-3.5 text-blue-600" />
                        <span>Cities in {selectedExplorerState === "all" ? "All Regions" : selectedExplorerState}:</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setSelectedExplorerCity("all")}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                            selectedExplorerCity === "all"
                              ? "bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-600/20"
                              : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                          }`}
                        >
                          All Cities
                        </button>
                        {Object.entries(explorerCityCounts)
                          .sort((a, b) => b[1] - a[1])
                          .map(([cityName, count]) => {
                            const isCitySelected = selectedExplorerCity === cityName;
                            return (
                              <button
                                key={cityName}
                                onClick={() => setSelectedExplorerCity(cityName)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border flex items-center gap-1.5 ${
                                  isCitySelected
                                    ? "bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-600/20"
                                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-200"
                                }`}
                              >
                                <span>{cityName}</span>
                                <span className={`text-[10px] font-bold ${isCitySelected ? "text-slate-900" : "text-blue-600"}`}>({count})</span>
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Filtered Data List Table */}
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xl space-y-0">
                  <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">
                      Showing <strong className="text-slate-900">{filteredExplorerLeads.length}</strong> User Enquiries
                      {selectedExplorerState !== "all" && <span className="text-emerald-600"> in {selectedExplorerState}</span>}
                      {selectedExplorerCity !== "all" && <span className="text-blue-600"> ({selectedExplorerCity})</span>}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono">Real-time Data Filter</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="p-4">User Name &amp; Contact</th>
                          <th className="p-4">Pipeline Category</th>
                          <th className="p-4">State</th>
                          <th className="p-4">City</th>
                          <th className="p-4">Created At</th>
                          <th className="p-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {filteredExplorerLeads.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-slate-500">
                              No user data matching the selected state/city filter.
                            </td>
                          </tr>
                        ) : (
                          filteredExplorerLeads.map((lead: any, idx: number) => (
                            <tr key={`${lead.type}-${lead.id}-${idx}`} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4 space-y-0.5">
                                <span className="font-bold text-slate-900 text-sm block">{lead.name}</span>
                                <span className="text-slate-500 text-[11px] block font-mono">{lead.phone} • {lead.email}</span>
                              </td>
                              <td className="p-4">
                                <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase bg-purple-500/10 text-purple-700 border border-purple-500/20">
                                  {lead.type}
                                </span>
                              </td>
                              <td className="p-4">
                                <span className="font-bold text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 text-xs inline-block">
                                  {lead.state || "N/A"}
                                </span>
                              </td>
                              <td className="p-4 font-semibold text-blue-600">{lead.city || "N/A"}</td>
                              <td className="p-4 text-slate-700 text-[11px]">
                                {lead.created_at ? new Date(lead.created_at).toLocaleString() : "N/A"}
                              </td>
                              <td className="p-4">
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-amber-500/10 text-amber-600 border border-amber-500/30">
                                  {lead.status === "new" ? "Unattended" : lead.status.replace("_", " ")}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            ) : (
              /* ── MAIN MATRIX: Active Agents Grid & Controls ── */
              <div className="space-y-6">
                
                {/* Summary Banner & Removed Agents Toggle */}
                <div className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <UserCheck className="w-5 h-5 text-purple-600 shrink-0" />
                    <p className="text-xs text-slate-700">
                      Performance matrix showing <strong className="text-slate-900">{(monitoringData.agent_performance || []).filter((a: any) => a.assignee_status !== "bin").length} active agent accounts</strong>. Unassigned leads tracked separately.
                    </p>
                  </div>

                  {removedAgents.length > 0 && (
                    <button
                      onClick={() => setShowRemovedList(!showRemovedList)}
                      className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 border border-rose-500/30 rounded-xl text-xs font-semibold flex items-center gap-2 shrink-0 transition-colors"
                    >
                      <UserX className="w-3.5 h-3.5 text-rose-600" />
                      <span>{showRemovedList ? "Hide" : "Show"} Removed Agents ({removedAgents.length})</span>
                    </button>
                  )}
                </div>

                {/* Optional Removed Agents Panel */}
                {showRemovedList && removedAgents.length > 0 && (
                  <div className="bg-rose-50 border border-rose-500/20 p-4 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-rose-700 uppercase tracking-wider flex items-center gap-2">
                        <UserX className="w-4 h-4 text-rose-600" />
                        Removed Agents (Hidden from Active Matrix):
                      </span>
                      <span className="text-[11px] text-slate-500">All historical lead &amp; audit data for these agents remains 100% safe.</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {removedAgents.map((rName) => (
                        <div key={rName} className="bg-white border border-rose-500/30 px-3 py-1.5 rounded-xl flex items-center gap-3 text-xs">
                          <span className="text-slate-800 font-semibold">{rName}</span>
                          <button
                            onClick={() => handleRestoreAgent(rName)}
                            className="text-emerald-600 hover:text-emerald-700 font-bold text-[11px] hover:underline"
                          >
                            Restore
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Agents Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {(monitoringData.agent_performance || [])
                    .filter((ag: any) => ag.assignee_status !== "bin")
                    .map((ag: any) => {
                      const isUnassigned = ag.agent_name === "Unassigned";
                      return (
                        <div
                          key={ag.agent_name}
                          className={`bg-white border rounded-2xl p-6 space-y-4 relative transition-all duration-300 ${
                            isUnassigned 
                              ? "border-amber-500/30 bg-white shadow-lg shadow-amber-500/5 hover:border-amber-400" 
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                            <div className="pr-6">
                              <h3 className={`font-bold text-base ${isUnassigned ? "text-amber-600" : "text-slate-900"}`}>{ag.agent_name}</h3>
                              <p className="text-xs text-slate-500">{isUnassigned ? "Leads awaiting assignment" : "Agent Workload Breakdown"}</p>
                            </div>
                            
                            <div className="flex items-center gap-3">
                              <span className={`text-2xl font-extrabold ${isUnassigned ? "text-amber-600" : "text-purple-600"}`}>{ag.total_assigned}</span>
                              
                              {/* Remove/Delete Agent Option for regular agents */}
                              {!isUnassigned && (
                                <button
                                  onClick={(e) => handleRemoveAgent(ag.agent_name, e)}
                                  className="p-1.5 bg-slate-50 hover:bg-rose-500/20 text-slate-500 hover:text-rose-600 rounded-lg transition-colors border border-slate-200 hover:border-rose-500/30"
                                  title={`Remove ${ag.agent_name} from active display (preserves all data)`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                              <p className="text-slate-500">Unattended</p>
                              <p className="text-lg font-bold text-amber-600">{ag.new || 0}</p>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                              <p className="text-slate-500">In Progress</p>
                              <p className="text-lg font-bold text-blue-600">{ag.in_progress || 0}</p>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                              <p className="text-slate-500">Responded</p>
                              <p className="text-lg font-bold text-emerald-600">{ag.responded || 0}</p>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                              <p className="text-slate-500">Called &amp; Closed</p>
                              <p className="text-lg font-bold text-purple-600">{ag.called_closed || 0}</p>
                            </div>
                          </div>

                          {/* Special CTA for Unassigned Card */}
                          {isUnassigned ? (
                            <button
                              onClick={() => setActiveLeadExplorer("unattended")}
                              className="w-full mt-2 py-2.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-700 font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-all group/btn"
                            >
                              <Filter className="w-3.5 h-3.5 text-amber-600" />
                              <span>Inspect Unassigned State Breakdown ({ag.total_assigned})</span>
                              <ChevronRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                            </button>
                          ) : (
                            <div className="space-y-2 pt-1">
                              {ag.total_assigned > 0 && (
                                <div>
                                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                                    <span>Closure Rate</span>
                                    <span className="text-emerald-600 font-bold">
                                      {Math.round(((ag.called_closed || 0) / ag.total_assigned) * 100)}%
                                    </span>
                                  </div>
                                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-emerald-500/60 rounded-full"
                                      style={{ width: `${Math.round(((ag.called_closed || 0) / ag.total_assigned) * 100)}%` }}
                                    />
                                  </div>
                                </div>
                              )}

                              <button
                                onClick={() => {
                                  setActiveDrawerAgent(ag.agent_name);
                                  setDrawerSelectedState("all");
                                  setDrawerSelectedCity("all");
                                  setDrawerSearchQuery("");
                                }}
                                className="w-full py-2 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-700 font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-all group/btn"
                              >
                                <Eye className="w-3.5 h-3.5 text-purple-600" />
                                <span>Inspect Agent Leads &amp; Breakdown</span>
                                <ChevronRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}

                  {(monitoringData.agent_performance || []).length === 0 && (
                    <div className="col-span-3 bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500">
                      <Users className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                      <p className="text-sm font-semibold text-slate-700">No agent data yet. Create agents and assign leads to see performance stats.</p>
                    </div>
                  )}
                </div>

              </div>
            )}

          </div>
        )}

        {/* ── VIEW 4: Manager Hierarchy & Team Performance Analytics ── */}
        {viewMode === "team" && (
          <div className="space-y-6">

            {/* Sub-View Switch & Primary Actions */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setTeamSubView("hierarchy")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                    teamSubView === "hierarchy"
                      ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/20"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Manager Hierarchy &amp; Conversion</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTeamSubView("directory")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                    teamSubView === "directory"
                      ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/20"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Team Directory &amp; Accounts ({team.active.length})</span>
                </button>
              </div>

              <button
                onClick={() => {
                  setEditingAccount(null);
                  setShowManagerModal(true);
                }}
                className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-purple-600/20 shrink-0 whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" />
                <span>Create Manager / Agent</span>
              </button>
            </div>

            {/* ── SUB-VIEW A: MANAGER HIERARCHY & CONVERSION ANALYTICS ── */}
            {teamSubView === "hierarchy" && (
              <div className="space-y-6">

                {/* Month & Year Filter Bar */}
                <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-4">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-600">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 tracking-tight">Period &amp; Timeline Filter</h3>
                        <p className="text-[11px] text-slate-500">Filter manager and agent lead volume and conversion rates by Month &amp; Year</p>
                      </div>
                    </div>

                    {/* Date Dropdowns */}
                    <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                      {/* Year Selector */}
                      <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                        <span className="text-slate-500 font-semibold">Year:</span>
                        <select
                          id="founder-hierarchy-year"
                          value={selectedHierarchyYear}
                          onChange={(e) => setSelectedHierarchyYear(e.target.value)}
                          className="bg-transparent text-slate-900 font-bold focus:outline-none cursor-pointer"
                        >
                          <option value="all" className="bg-white">All Years</option>
                          {availableYears.map((yr) => (
                            <option key={yr} value={yr} className="bg-white">{yr}</option>
                          ))}
                        </select>
                      </div>

                      {/* Month Selector */}
                      <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                        <span className="text-slate-500 font-semibold">Month:</span>
                        <select
                          id="founder-hierarchy-month"
                          value={selectedHierarchyMonth}
                          onChange={(e) => setSelectedHierarchyMonth(e.target.value)}
                          className="bg-transparent text-slate-900 font-bold focus:outline-none cursor-pointer"
                        >
                          <option value="all" className="bg-white">All Months</option>
                          {monthsList.map((m) => (
                            <option key={m.value} value={m.value} className="bg-white">{m.label}</option>
                          ))}
                        </select>
                      </div>

                      {/* Quick Presets */}
                      <button
                        type="button"
                        onClick={() => {
                          const now = new Date();
                          setSelectedHierarchyYear(now.getFullYear().toString());
                          setSelectedHierarchyMonth((now.getMonth() + 1).toString().padStart(2, "0"));
                        }}
                        className="px-3 py-2 bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-700 rounded-xl text-xs font-bold transition-colors"
                      >
                        This Month
                      </button>

                      {(selectedHierarchyYear !== "all" || selectedHierarchyMonth !== "all") && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedHierarchyYear("all");
                            setSelectedHierarchyMonth("all");
                          }}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                        >
                          Reset to All Time
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Active Period Badge */}
                  <div className="flex items-center gap-2 text-xs text-slate-500 border-t border-slate-200 pt-3">
                    <span className="font-semibold text-slate-700">Active Filter Scope:</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-700 border border-purple-500/20 font-bold">
                      {selectedHierarchyMonth === "all" ? "All Months" : monthsList.find(m => m.value === selectedHierarchyMonth)?.label}{" "}
                      {selectedHierarchyYear === "all" ? "All Time" : selectedHierarchyYear}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      ({periodLeads.length} total lead events in this timeline)
                    </span>
                  </div>
                </div>

                {/* Top Hierarchy KPI Summary Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Total Managers */}
                  <div className="bg-white border border-blue-500/20 rounded-2xl p-5 relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Total Managers</p>
                      <Shield className="w-4 h-4 text-blue-600" />
                    </div>
                    <p className="text-3xl font-extrabold text-blue-600 mt-2">{allManagersList.length}</p>
                    <p className="text-[11px] text-slate-500 mt-1">Management accounts</p>
                  </div>

                  {/* Total Agents */}
                  <div className="bg-white border border-purple-500/20 rounded-2xl p-5 relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-purple-600">Total Agents</p>
                      <UserCheck className="w-4 h-4 text-purple-600" />
                    </div>
                    <p className="text-3xl font-extrabold text-purple-600 mt-2">{allAgentsList.length}</p>
                    <p className="text-[11px] text-slate-500 mt-1">Active field agents</p>
                  </div>

                  {/* Period Leads Assigned */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-700">Period Leads Assigned</p>
                      <Layers className="w-4 h-4 text-amber-600" />
                    </div>
                    <p className="text-3xl font-extrabold text-slate-900 mt-2">{totalPeriodAssignedLeads}</p>
                    <p className="text-[11px] text-slate-500 mt-1">Assigned to team in period</p>
                  </div>

                  {/* Period Team Conversion Rate */}
                  <div className="bg-white border border-emerald-500/20 rounded-2xl p-5 relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Team Conversion Rate</p>
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                    </div>
                    <p className="text-3xl font-extrabold text-emerald-600 mt-2">{totalPeriodConversionRate}%</p>
                    <p className="text-[11px] text-slate-500 mt-1">Closed leads / Assigned leads</p>
                  </div>
                </div>

                {/* ── MANAGER HIERARCHY ACCORDION LIST ── */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                      <Shield className="w-4 h-4 text-blue-600" />
                      <span>Manager Team Breakdown &amp; Agent Performance ({managerHierarchy.length} Managers)</span>
                    </h3>

                    <button
                      type="button"
                      onClick={() => {
                        const allOpen = managerHierarchy.every(mh => expandedManagers[mh.manager.username]);
                        const next: Record<string, boolean> = {};
                        managerHierarchy.forEach(mh => {
                          next[mh.manager.username] = !allOpen;
                        });
                        setExpandedManagers(next);
                      }}
                      className="text-xs font-semibold text-purple-600 hover:text-purple-700 transition-colors"
                    >
                      {managerHierarchy.every(mh => expandedManagers[mh.manager.username]) ? "Collapse All" : "Expand All Teams"}
                    </button>
                  </div>

                  {managerHierarchy.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500">
                      <Shield className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                      <p className="font-semibold text-sm text-slate-700">No Managers created yet.</p>
                      <p className="text-xs text-slate-500 mt-1">Click "Create Manager / Agent" above to add your first branch manager.</p>
                    </div>
                  ) : (
                    managerHierarchy.map((mh) => {
                      const isExpanded = expandedManagers[mh.manager.username] !== false; // default open

                      return (
                        <div
                          key={mh.manager.id}
                          className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl overflow-hidden transition-all duration-200"
                        >
                          {/* Manager Header Card */}
                          <div className="p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-slate-50">
                            {/* Manager Identity */}
                            <div className="flex items-center gap-3.5">
                              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-600 font-extrabold text-lg shrink-0">
                                {mh.manager.username.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="flex items-center gap-2.5 flex-wrap">
                                  <h4 className="font-bold text-slate-900 text-base">
                                    @{mh.manager.username}
                                  </h4>
                                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-blue-500/15 border border-blue-500/30 text-blue-700">
                                    Manager
                                  </span>
                                  {(() => {
                                    const z = mh.manager.assigned_zone || mh.manager.permissions?.zone || "north";
                                    const zName = mh.manager.permissions?.zone_name || (z === "north" ? "North Zone" : `${z.toUpperCase()} Zone`);
                                    const stCount = mh.manager.assigned_states?.length || mh.manager.permissions?.assigned_states?.length || (z === "north" ? 10 : 0);
                                    return (
                                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 flex items-center gap-1 shadow-xs">
                                        <Compass className="w-3 h-3 text-emerald-600" />
                                        {zName} {stCount > 0 ? `(${stCount} States)` : ""}
                                      </span>
                                    );
                                  })()}
                                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/10 border border-purple-500/20 text-purple-700">
                                    {mh.agentCount} {mh.agentCount === 1 ? "Agent" : "Agents"} Working Under
                                  </span>
                                </div>
                                <p className="text-xs text-slate-500 mt-0.5">
                                  {mh.manager.full_name} {mh.manager.phone ? `• ${mh.manager.phone}` : ""}
                                </p>
                              </div>
                            </div>

                            {/* Manager Team Aggregated Metrics & Controls */}
                            <div className="flex items-center gap-4 w-full lg:w-auto justify-between lg:justify-end border-t lg:border-t-0 border-slate-200 pt-3 lg:pt-0">
                              {/* Team Assigned Leads in Period */}
                              <div className="text-left lg:text-right">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Team Leads</p>
                                <p className="text-lg font-extrabold text-slate-900">
                                  {mh.teamAssigned} <span className="text-xs font-normal text-slate-500">leads</span>
                                </p>
                              </div>

                              {/* Team Conversion Rate */}
                              <div className="text-left lg:text-right">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Conversion Rate</p>
                                <div className="flex items-center gap-1.5">
                                  <span className={`text-lg font-extrabold ${
                                    mh.teamConversionRate >= 60 ? "text-emerald-600" : mh.teamConversionRate >= 30 ? "text-blue-600" : "text-amber-600"
                                  }`}>
                                    {mh.teamConversionRate}%
                                  </span>
                                  <span className="text-[10px] text-slate-500">({mh.teamClosed} closed)</span>
                                </div>
                              </div>

                              {/* Actions */}
                              <div className="flex items-center gap-2">
                                <ConvertRoleButton account={mh.manager} onClick={() => startConvertAccount(mh.manager)} />
                                <button
                                  type="button"
                                  onClick={() => startEditAccount(mh.manager)}
                                  className="p-2 bg-white hover:bg-purple-500/20 text-slate-500 hover:text-purple-700 rounded-xl border border-slate-200 transition-colors"
                                  title="Edit Manager"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleManagerExpanded(mh.manager.username)}
                                  className="p-2 bg-white hover:bg-slate-200 text-slate-700 rounded-xl border border-slate-200 flex items-center gap-1.5 text-xs font-bold transition-colors"
                                >
                                  <span>{isExpanded ? "Hide Agents" : `Show ${mh.agentCount} Agents`}</span>
                                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Expanded: Agents Under this Manager */}
                          {isExpanded && (
                            <div className="border-t border-slate-200 bg-slate-50 p-4 space-y-3">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-slate-500 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                                  <UserCheck className="w-3.5 h-3.5 text-purple-600" />
                                  Agents Created &amp; Managed by @{mh.manager.username} ({mh.agentCount})
                                </span>
                              </div>

                              {mh.agents.length === 0 ? (
                                <div className="p-6 text-center text-slate-500 border border-slate-200 rounded-xl bg-white">
                                  <p className="text-xs">No agents created by @{mh.manager.username} yet.</p>
                                  <p className="text-[11px] text-slate-400 mt-0.5">When this manager creates agents in their manager panel or when you assign agents to them, they will appear here with live lead counts &amp; conversion rates.</p>
                                </div>
                              ) : (
                                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                                  <table className="w-full text-left text-xs text-slate-700">
                                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 text-[10px]">
                                      <tr>
                                        <th className="p-3">Agent Username</th>
                                        <th className="p-3">Full Name</th>
                                        <th className="p-3 text-center">Period Leads Assigned</th>
                                        <th className="p-3 text-center">Conversion Rate</th>
                                        <th className="p-3 text-right">Actions</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                      {mh.agents.map((ag: any) => {
                                        const { totalAssigned, conversionRate } = ag.stats;

                                        return (
                                          <tr key={ag.id} className="hover:bg-slate-200 transition-colors">
                                            <td className="p-3 font-mono font-bold text-slate-900 flex items-center gap-1.5">
                                              <UserCheck className="w-3.5 h-3.5 text-purple-600" />
                                              <span>@{ag.username}</span>
                                            </td>

                                            <td className="p-3 text-slate-700 font-medium">
                                              {ag.full_name}
                                              {ag.phone && <span className="text-[11px] text-slate-500 block">{ag.phone}</span>}
                                            </td>

                                            <td className="p-3 text-center font-extrabold text-slate-900 text-sm">
                                              {totalAssigned}
                                            </td>

                                            <td className="p-3 text-center">
                                              <div className="flex flex-col items-center gap-1">
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                                                  conversionRate >= 60 
                                                    ? "bg-emerald-500/20 text-emerald-700 border border-emerald-500/30" 
                                                    : conversionRate >= 30 
                                                    ? "bg-blue-500/20 text-blue-700 border border-blue-500/30" 
                                                    : "bg-amber-500/20 text-amber-700 border border-amber-500/30"
                                                }`}>
                                                  {conversionRate}%
                                                </span>
                                                {totalAssigned > 0 && (
                                                  <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
                                                    <div
                                                      className="h-full bg-emerald-500 rounded-full"
                                                      style={{ width: `${conversionRate}%` }}
                                                    />
                                                  </div>
                                                )}
                                              </div>
                                            </td>

                                            <td className="p-3 text-right">
                                              <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    setActiveDrawerAgent(ag.username);
                                                    setDrawerSelectedState("all");
                                                    setDrawerSelectedCity("all");
                                                    setDrawerSearchQuery("");
                                                  }}
                                                  className="px-2.5 py-1 bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 border border-purple-500/30 rounded-lg text-[11px] font-bold transition-colors"
                                                  title="Inspect Agent Lead Log"
                                                >
                                                  Inspect Leads
                                                </button>
                                                <ConvertRoleButton account={ag} onClick={() => startConvertAccount(ag)} />
                                                <button
                                                  type="button"
                                                  onClick={() => startEditAccount(ag)}
                                                  className="p-1.5 bg-white hover:bg-purple-500/20 text-slate-500 hover:text-purple-700 rounded-lg border border-slate-200 transition-colors"
                                                  title="Edit Agent"
                                                >
                                                  <Edit2 className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() => handleDeleteAccount(ag.id, ag.username)}
                                                  className="p-1.5 bg-white hover:bg-rose-500/20 text-slate-500 hover:text-rose-600 rounded-lg border border-slate-200 transition-colors"
                                                  title="Delete Agent"
                                                >
                                                  <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                              </div>
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* ── UNLINKED / FOUNDER DIRECT AGENTS SECTION ── */}
                {unlinkedAgents.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-slate-500" />
                        <h4 className="text-sm font-bold text-slate-900 tracking-tight">Founder Direct / Central Agents ({unlinkedAgents.length})</h4>
                      </div>
                      <span className="text-xs text-slate-500">Not assigned to a specific branch manager</span>
                    </div>

                    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                      <table className="w-full text-left text-xs text-slate-700">
                        <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 text-[10px]">
                          <tr>
                            <th className="p-3">Agent Username</th>
                            <th className="p-3">Full Name</th>
                            <th className="p-3 text-center">Period Leads Assigned</th>
                            <th className="p-3 text-center">Conversion Rate</th>
                            <th className="p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {unlinkedAgents.map((ag: any) => {
                            const { totalAssigned, conversionRate } = ag.stats;

                            return (
                              <tr key={ag.id} className="hover:bg-slate-200 transition-colors">
                                <td className="p-3 font-mono font-bold text-slate-900 flex items-center gap-1.5">
                                  <UserCheck className="w-3.5 h-3.5 text-purple-600" />
                                  <span>@{ag.username}</span>
                                </td>

                                <td className="p-3 text-slate-700 font-medium">
                                  {ag.full_name}
                                  {ag.phone && <span className="text-[11px] text-slate-500 block">{ag.phone}</span>}
                                </td>

                                <td className="p-3 text-center font-extrabold text-slate-900 text-sm">
                                  {totalAssigned}
                                </td>

                                <td className="p-3 text-center">
                                  <div className="flex flex-col items-center gap-1">
                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                                      conversionRate >= 60 
                                        ? "bg-emerald-500/20 text-emerald-700 border border-emerald-500/30" 
                                        : conversionRate >= 30 
                                        ? "bg-blue-500/20 text-blue-700 border border-blue-500/30" 
                                        : "bg-amber-500/20 text-amber-700 border border-amber-500/30"
                                    }`}>
                                      {conversionRate}%
                                    </span>
                                    {totalAssigned > 0 && (
                                      <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                          className="h-full bg-emerald-500 rounded-full"
                                          style={{ width: `${conversionRate}%` }}
                                        />
                                      </div>
                                    )}
                                  </div>
                                </td>

                                <td className="p-3 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActiveDrawerAgent(ag.username);
                                        setDrawerSelectedState("all");
                                        setDrawerSelectedCity("all");
                                        setDrawerSearchQuery("");
                                      }}
                                      className="px-2.5 py-1 bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 border border-purple-500/30 rounded-lg text-[11px] font-bold transition-colors"
                                      title="Inspect Agent Lead Log"
                                    >
                                      Inspect Leads
                                    </button>
                                    <ConvertRoleButton account={ag} onClick={() => startConvertAccount(ag)} />
                                    <button
                                      type="button"
                                      onClick={() => startEditAccount(ag)}
                                      className="p-1.5 bg-white hover:bg-purple-500/20 text-slate-500 hover:text-purple-700 rounded-lg border border-slate-200 transition-colors"
                                      title="Edit Agent"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteAccount(ag.id, ag.username)}
                                      className="p-1.5 bg-white hover:bg-rose-500/20 text-slate-500 hover:text-rose-600 rounded-lg border border-slate-200 transition-colors"
                                      title="Delete Agent"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* ── SUB-VIEW B: TEAM DIRECTORY, STATUS & BIN ── */}
            {teamSubView === "directory" && (
              <TeamDirectory
                team={team}
                token={authToken}
                viewerRole="founder"
                notify={showToast}
                onAuthError={handleSessionEnded}
                onCreate={() => { setEditingAccount(null); setShowManagerModal(true); }}
                onEdit={(acc) => startEditAccount(acc)}
                onBin={(acc) => setBinTarget(acc)}
                onConvert={(acc) => startConvertAccount(acc)}
              />
            )}

          </div>
        )}

        {/* ── VIEW 5: Real-time Audit Activity Logs Stream ── */}
        {viewMode === "reports" && (
          <ReportView token={authToken} role="founder" accent="purple" onAuthError={handleSessionEnded} notify={showToast} />
        )}

        {viewMode === "audit_logs" && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-600" />
              System Audit Log Stream ({monitoringData.activity_logs?.length || 0} events)
            </h3>
            
            <div className="space-y-3 font-mono text-xs max-h-150 overflow-y-auto pr-1">
              {(monitoringData.activity_logs || []).map((log: any) => (
                <div key={log.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-start gap-3">
                  <Activity className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="font-semibold text-purple-700">{log.performed_by}</span>
                      <span className="text-[10px]">{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-slate-900 font-sans text-[11px]">
                      <span className="text-amber-600 font-bold">[{log.enquiry_type?.toUpperCase()} #{log.enquiry_id}]</span>{" "}
                      {log.action?.replace("_", " ")} — {log.enquiry_title}
                    </p>
                    {log.details && (
                      <p className="text-slate-500 text-[11px] font-sans">{log.details}</p>
                    )}
                  </div>
                </div>
              ))}

              {(monitoringData.activity_logs || []).length === 0 && (
                <div className="py-12 text-center text-slate-500">
                  <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm">No audit log entries yet. Actions taken in Manager or Agent panels will appear here in real-time.</p>
                </div>
              )}
            </div>
          </div>
        )}

      </main>

      {/* ── RIGHT SLIDE-OVER DRAWER FOR ASSIGNED AGENT LEADS & BREAKDOWN ── */}
      {activeDrawerAgent && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-50 overflow-hidden animate-in fade-in duration-300">
          <div className="relative w-full h-full max-w-7xl mx-auto flex flex-col z-10 overflow-hidden">
            {/* Drawer Header */}
            <div className="p-6 border-b border-slate-200 bg-white flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-500/10 border border-purple-500/30 rounded-xl flex items-center justify-center text-purple-600 font-extrabold text-lg">
                  {activeDrawerAgent.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">{activeDrawerAgent}</h2>
                    <span className="px-2.5 py-0.5 text-[10px] font-extrabold uppercase bg-purple-500/10 text-purple-700 border border-purple-500/30 rounded-full">
                      {drawerAgentLeads.length} Assigned Leads
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">Agent Performance, Region Breakdown &amp; Lead Logs</p>
                </div>
              </div>

              <button
                onClick={() => setActiveDrawerAgent(null)}
                className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 rounded-xl transition-colors text-xs font-bold flex items-center gap-1 border border-slate-300"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Close</span>
              </button>
            </div>

            {/* Scrollable Content inside Drawer */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Agent Quick Stats Row */}
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="bg-white border border-slate-200 p-3.5 rounded-xl">
                  <p className="text-slate-500 font-semibold">Total Assigned</p>
                  <p className="text-xl font-extrabold text-purple-600 mt-1">{drawerAgentLeads.length}</p>
                </div>
                <div className="bg-white border border-slate-200 p-3.5 rounded-xl">
                  <p className="text-slate-500 font-semibold">Responded / Closed</p>
                  <p className="text-xl font-extrabold text-emerald-600 mt-1">
                    {drawerAgentLeads.filter((l: any) => l.status === "responded" || l.status === "called_closed").length}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 p-3.5 rounded-xl">
                  <p className="text-slate-500 font-semibold">Pending Action</p>
                  <p className="text-xl font-extrabold text-amber-600 mt-1">
                    {drawerAgentLeads.filter((l: any) => l.status === "new" || l.status === "in_progress").length}
                  </p>
                </div>
              </div>

              {/* State & City Breakdown Pills inside Drawer */}
              <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-4">
                
                {/* Search Bar */}
                <div className="relative w-full">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={drawerSearchQuery}
                    onChange={(e) => setDrawerSearchQuery(e.target.value)}
                    placeholder={`Search ${activeDrawerAgent}'s leads...`}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-purple-500"
                  />
                </div>

                {/* State Pills */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 text-emerald-600" />
                      Filter by State ({Object.keys(drawerStateCounts).length} States):
                    </span>
                    {drawerSelectedState !== "all" && (
                      <button
                        onClick={() => {
                          setDrawerSelectedState("all");
                          setDrawerSelectedCity("all");
                        }}
                        className="text-[11px] text-purple-600 hover:text-purple-700 font-semibold"
                      >
                        Reset State
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setDrawerSelectedState("all");
                        setDrawerSelectedCity("all");
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border flex items-center gap-1.5 ${
                        drawerSelectedState === "all"
                          ? "bg-purple-600 border-purple-500 text-white"
                          : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                      }`}
                    >
                      <span>All States</span>
                      <span className="text-[10px] opacity-80">({drawerAgentLeads.length})</span>
                    </button>

                    {Object.entries(drawerStateCounts)
                      .sort((a, b) => b[1] - a[1])
                      .map(([sName, count]) => {
                        const isSelected = drawerSelectedState === sName;
                        return (
                          <button
                            key={sName}
                            onClick={() => {
                              setDrawerSelectedState(sName);
                              setDrawerSelectedCity("all");
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border flex items-center gap-2 ${
                              isSelected
                                ? "bg-emerald-600 border-emerald-500 text-white shadow-md shadow-emerald-600/20"
                                : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-200"
                            }`}
                          >
                            <span>{sName}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                              isSelected ? "bg-white/20 text-slate-900" : "bg-emerald-500/10 text-emerald-600"
                            }`}>
                              {count}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>

                {/* City Pills */}
                {Object.keys(drawerCityCounts).length > 0 && (
                  <div className="pt-3 border-t border-slate-200 space-y-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-blue-600" />
                      Cities:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => setDrawerSelectedCity("all")}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all border ${
                          drawerSelectedCity === "all"
                            ? "bg-blue-600 border-blue-500 text-white"
                            : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-200"
                        }`}
                      >
                        All Cities
                      </button>
                      {Object.entries(drawerCityCounts)
                        .sort((a, b) => b[1] - a[1])
                        .map(([cName, count]) => {
                          const isCSelected = drawerSelectedCity === cName;
                          return (
                            <button
                              key={cName}
                              onClick={() => setDrawerSelectedCity(cName)}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all border flex items-center gap-1 ${
                                isCSelected
                                  ? "bg-blue-600 border-blue-500 text-white"
                                  : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-200"
                              }`}
                            >
                              <span>{cName}</span>
                              <span className="text-blue-600 font-bold">({count})</span>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>

              {/* Data Table */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xl">
                <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Showing {filteredDrawerLeads.length} leads assigned to {activeDrawerAgent}
                    {drawerSelectedState !== "all" && <span className="text-emerald-600"> in {drawerSelectedState}</span>}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="p-3">Client</th>
                        <th className="p-3">Type</th>
                        <th className="p-3">State / City</th>
                        <th className="p-3">Assigned At</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Response Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredDrawerLeads.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-6 text-center text-slate-500">
                            No leads matching filters for this agent.
                          </td>
                        </tr>
                      ) : (
                        filteredDrawerLeads.map((lead: any, idx: number) => (
                          <tr key={`${lead.type}-${lead.id}-${idx}`} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3 space-y-0.5">
                              <span className="font-bold text-slate-900 block">{lead.name}</span>
                              <span className="text-slate-500 text-[11px] block">{lead.phone}</span>
                            </td>
                            <td className="p-3">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-purple-500/10 text-purple-700 border border-purple-500/20">
                                {lead.type}
                              </span>
                            </td>
                            <td className="p-3">
                              <span className="text-emerald-600 font-semibold block">{lead.state || "N/A"}</span>
                              <span className="text-slate-500 text-[11px] block">{lead.city || "N/A"}</span>
                            </td>
                            <td className="p-3 text-slate-700 text-[11px]">
                              {lead.assigned_at ? new Date(lead.assigned_at).toLocaleDateString() : "N/A"}
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                lead.status === "new"
                                  ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                                  : lead.status === "in_progress"
                                  ? "bg-blue-500/10 text-blue-600 border-blue-500/30"
                                  : lead.status === "responded"
                                  ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                                  : "bg-purple-500/10 text-purple-600 border-purple-500/30"
                              }`}>
                                {lead.status.replace("_", " ")}
                              </span>
                            </td>
                            <td className="p-3 text-[11px] text-slate-500">
                              {lead.note ? (
                                <div
                                  onClick={() => setExpandedNoteId(expandedNoteId === `${lead.type}-${lead.id}` ? null : `${lead.type}-${lead.id}`)}
                                  className={`cursor-pointer transition-colors ${
                                    expandedNoteId === `${lead.type}-${lead.id}`
                                      ? "whitespace-pre-wrap min-w-50 text-slate-700"
                                      : "max-w-37.5 truncate hover:text-slate-900"
                                  }`}
                                  title={expandedNoteId === `${lead.type}-${lead.id}` ? "Click to collapse" : "Click to read full note"}
                                >
                                  {lead.note}
                                </div>
                              ) : (
                                "-"
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ── TEAM ACCOUNT DIALOGS (create / edit with territory, move to bin) ── */}
      <AccountFormModal
        open={showManagerModal}
        account={editingAccount}
        startRole={convertRole}
        managers={team.active}
        token={authToken}
        viewerRole="founder"
        notify={showToast}
        onAuthError={handleSessionEnded}
        onClose={() => { setShowManagerModal(false); setEditingAccount(null); setConvertRole(undefined); }}
        onSaved={refreshTeam}
      />
      <BinDialog
        account={binTarget}
        assignees={team.active}
        token={authToken}
        viewerRole="founder"
        notify={showToast}
        onAuthError={handleSessionEnded}
        onClose={() => setBinTarget(null)}
        onDone={refreshTeam}
      />
    </div>
  );
}
