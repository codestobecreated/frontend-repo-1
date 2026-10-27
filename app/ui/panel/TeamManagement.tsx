"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Archive,
  ArchiveRestore,
  ArrowLeftRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  Edit2,
  History,
  Eye,
  EyeOff,
  KeyRound,
  MapPin,
  Power,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { panelFetch, PanelAuthError, ZonesResponse, ZoneData } from "./api";
import { AccountHistoryModal } from "./History";

export interface TeamAccount {
  id: number;
  username: string;
  full_name: string;
  role: "manager" | "agent";
  phone?: string | null;
  email?: string | null;
  is_active: boolean;
  is_deleted: boolean;
  deleted_at?: string | null;
  deleted_by_name?: string | null;
  assigned_zone: string;
  zone_name: string;
  scope: { state: string; cities: string[] }[];
  assigned_states: string[];
  lead_count: number;
  team_count: number;
  created_by: number | null;
  created_by_username?: string | null;
  created_by_name?: string | null;
  created_by_role?: string | null;
  created_at: string;
  last_login_at?: string | null;
}

type Notify = (message: string, type?: "success" | "error" | "info") => void;

interface CommonProps {
  token: string;
  /** Role of the logged-in user: founder manages everyone, a manager manages only their own agents. */
  viewerRole: "founder" | "manager";
  notify: Notify;
  onAuthError: (err: PanelAuthError) => void;
}

const inputCls =
  "w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-purple-500";

function handleError(err: any, props: CommonProps, fallback: string) {
  if (err instanceof PanelAuthError) {
    props.onAuthError(err);
    return;
  }
  props.notify(err?.message || fallback, "error");
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  return isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

// ─── Territory picker (zones → states → cities from real lead data) ───────────

type ScopeMap = Record<string, { all: boolean; cities: string[] }>;

function scopeToMap(scope: { state: string; cities: string[] }[]): ScopeMap {
  const map: ScopeMap = {};
  scope.forEach((s) => {
    map[s.state] = { all: s.cities.length === 0, cities: [...s.cities] };
  });
  return map;
}

export function mapToScope(map: ScopeMap) {
  return Object.entries(map)
    .filter(([, v]) => v.all || v.cities.length > 0)
    .map(([state, v]) => ({ state, cities: v.all ? [] : v.cities }));
}

// Zone ids are stored comma-separated ("south,west"); "all" means All India and is never combined.
export const parseZoneIds = (value: string | null | undefined) =>
  (value || "").split(",").map((z) => z.trim()).filter(Boolean);

function TerritoryPicker({
  zones,
  zoneIds,
  setZoneIds,
  scopeMap,
  setScopeMap,
  loading,
}: {
  zones: ZonesResponse | null;
  zoneIds: string[];
  setZoneIds: (z: string[]) => void;
  scopeMap: ScopeMap;
  setScopeMap: (m: ScopeMap) => void;
  loading: boolean;
}) {
  const [openState, setOpenState] = useState<string | null>(null);
  const allIndia = zoneIds.includes("all");
  const selectedZones: ZoneData[] = allIndia ? [] : (zones?.zones || []).filter((z) => zoneIds.includes(z.id));
  const selected = mapToScope(scopeMap);
  const selectedLeads = selectedZones.reduce(
    (total, zone) =>
      total +
      zone.states.reduce((sum, st) => {
        const entry = scopeMap[st.name];
        if (!entry) return sum;
        if (entry.all) return sum + st.leads;
        return sum + st.cities.filter((c) => entry.cities.includes(c.name)).reduce((s, c) => s + c.leads, 0);
      }, 0),
    0
  );

  const toggleZone = (id: string) => {
    setOpenState(null);
    if (id === "all") {
      // All India replaces any zone selection; clicking it again clears it
      setZoneIds(allIndia ? [] : ["all"]);
      setScopeMap({});
      return;
    }
    const z = zones?.zones.find((zz) => zz.id === id);
    const base = allIndia ? [] : zoneIds;
    const next = { ...(allIndia ? {} : scopeMap) };
    if (base.includes(id)) {
      // Removing a zone also unticks its states
      setZoneIds(base.filter((x) => x !== id));
      z?.states.forEach((st) => delete next[st.name]);
    } else {
      setZoneIds([...base, id]);
      // Pre-select every state of the added zone that already has leads; founder can untick
      z?.states.forEach((st) => {
        if (st.leads > 0 && !next[st.name]) next[st.name] = { all: true, cities: [] };
      });
    }
    setScopeMap(next);
  };

  const toggleState = (stateName: string) => {
    const next = { ...scopeMap };
    if (next[stateName]) delete next[stateName];
    else next[stateName] = { all: true, cities: [] };
    setScopeMap(next);
  };

  const toggleCity = (stateName: string, city: string, allCities: string[]) => {
    const next = { ...scopeMap };
    const current = next[stateName] || { all: false, cities: [] };
    let cities = current.all ? [...allCities] : [...current.cities];
    cities = cities.includes(city) ? cities.filter((c) => c !== city) : [...cities, city];
    if (cities.length === 0) delete next[stateName];
    else next[stateName] = { all: false, cities };
    setScopeMap(next);
  };

  const setWholeState = (stateName: string) => {
    setScopeMap({ ...scopeMap, [stateName]: { all: true, cities: [] } });
  };

  return (
    <div className="space-y-3 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-blue-500/30">
      <div className="flex items-start justify-between flex-wrap gap-2">
        <div>
          <label className="text-xs font-extrabold uppercase tracking-wider text-blue-600 flex items-center gap-1.5">
            <Compass className="w-4 h-4" />
            Territory &amp; Lead Data Assignment
          </label>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Counts come from real Franchise, Zero Investment &amp; Contact leads. Pick one or more zones; the manager will see{" "}
            <span className="text-emerald-600 font-bold">only</span> the states and cities you tick.
          </p>
        </div>
        {loading && <RefreshCw className="w-4 h-4 text-slate-500 animate-spin" />}
      </div>

      {/* Zone cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(zones?.zones || []).map((z) => {
          const active = !allIndia && zoneIds.includes(z.id);
          return (
            <button
              key={z.id}
              type="button"
              onClick={() => toggleZone(z.id)}
              aria-pressed={active}
              className={`relative p-2.5 rounded-xl border text-left transition-all ${
                active ? "bg-blue-600/20 border-blue-500 ring-1 ring-blue-500" : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <span
                className={`absolute top-2 right-2 w-4 h-4 rounded border flex items-center justify-center text-[10px] font-black ${
                  active ? "bg-blue-600 border-blue-600 text-white" : "bg-white border-slate-300 text-transparent"
                }`}
                aria-hidden="true"
              >
                ✓
              </span>
              <span className={`text-xs font-bold block pr-5 ${active ? "text-slate-900" : "text-slate-700"}`}>{z.name}</span>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                {z.states.filter((s) => s.leads > 0).length}/{z.state_count} states • {z.city_count} cities
              </span>
              <span className={`text-[11px] font-bold block mt-0.5 ${z.leads ? "text-emerald-600" : "text-slate-400"}`}>
                {z.leads} leads
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => toggleZone("all")}
          aria-pressed={allIndia}
          className={`p-2.5 rounded-xl border text-left transition-all ${
            allIndia ? "bg-amber-500/15 border-amber-500 ring-1 ring-amber-500" : "bg-white border-slate-200 hover:border-slate-300"
          }`}
        >
          <span className={`text-xs font-bold block ${allIndia ? "text-slate-900" : "text-slate-700"}`}>All India</span>
          <span className="text-[10px] text-slate-500 block mt-0.5">Every state &amp; city</span>
          <span className="text-[11px] font-bold block mt-0.5 text-amber-600">{zones?.total_leads ?? 0} leads</span>
        </button>
      </div>

      {allIndia && (
        <p className="text-[11px] text-amber-700 bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5">
          All India access: this manager will see every lead in the country, including new states.
        </p>
      )}

      {selectedZones.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-200 pb-2">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              {selectedZones.map((z) => z.name).join(" + ")}: tick states, or open a state to pick cities
            </span>
            <span className="text-[11px] text-emerald-600 font-bold">
              {selected.length} states selected • {selectedLeads} leads
            </span>
          </div>

          <div className="space-y-1 max-h-72 overflow-y-auto pr-1">
            {selectedZones.map((zone) => (
              <React.Fragment key={zone.id}>
                {selectedZones.length > 1 && (
                  <p className="pt-1.5 pb-0.5 text-[10px] font-extrabold uppercase tracking-wider text-blue-700">{zone.name}</p>
                )}
            {zone.states.map((st) => {
              const entry = scopeMap[st.name];
              const isOpen = openState === st.name;
              const partial = entry && !entry.all;
              return (
                <div key={st.name} className="rounded-lg border border-slate-200 bg-slate-50">
                  <div className="flex items-center gap-2 px-2.5 py-2">
                    <input
                      type="checkbox"
                      checked={!!entry}
                      ref={(el) => {
                        if (el) el.indeterminate = !!partial;
                      }}
                      onChange={() => toggleState(st.name)}
                      className="w-4 h-4 accent-blue-500 cursor-pointer"
                      aria-label={`Select ${st.name}`}
                    />
                    <button
                      type="button"
                      onClick={() => setOpenState(isOpen ? null : st.name)}
                      className="flex-1 flex items-center justify-between text-left"
                    >
                      <span className="text-xs font-semibold text-slate-800 flex items-center gap-1">
                        {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                        {st.name}
                        {partial && <span className="text-[10px] text-blue-700 ml-1">({entry.cities.length} cities)</span>}
                        {entry?.all && <span className="text-[10px] text-emerald-600 ml-1">(whole state)</span>}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {st.cities.length} cities • <span className={st.leads ? "text-emerald-600 font-bold" : ""}>{st.leads} leads</span>
                        {st.new > 0 && <span className="text-amber-600"> • {st.new} new</span>}
                      </span>
                    </button>
                  </div>
                  {isOpen && (
                    <div className="px-3 pb-3 space-y-2">
                      {st.cities.length === 0 ? (
                        <p className="text-[11px] text-slate-500">No leads from {st.name} yet. Ticking the state still includes future leads.</p>
                      ) : (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-slate-500">Whole state includes cities from future leads too.</span>
                            <button type="button" onClick={() => setWholeState(st.name)} className="text-[11px] text-blue-700 hover:underline">
                              Select whole state
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {st.cities.map((c) => {
                              const on = !!entry && (entry.all || entry.cities.includes(c.name));
                              return (
                                <button
                                  key={c.name}
                                  type="button"
                                  onClick={() => toggleCity(st.name, c.name, st.cities.map((x) => x.name))}
                                  className={`px-2 py-1 rounded-lg text-[11px] border transition-colors ${
                                    on ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-700" : "bg-white border-slate-200 text-slate-500"
                                  }`}
                                >
                                  {c.name} <span className="opacity-70">({c.leads})</span>
                                </button>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {zones && zones.unmapped.length > 0 && (
        <p className="text-[10px] text-slate-500">
          Leads with a state outside the zones (only visible to Founder / All India):{" "}
          {zones.unmapped.map((s) => `${s.name} (${s.leads})`).join(", ")}
        </p>
      )}
    </div>
  );
}

// ─── Create / edit account modal ─────────────────────────────────────────────

export function AccountFormModal(
  props: CommonProps & {
    open: boolean;
    account: TeamAccount | null;
    managers: TeamAccount[];
    defaultRole?: "manager" | "agent";
    defaultManagerId?: number | null;
    /** Founder's "Make Manager / Make Agent" opens the edit form with the new role already picked */
    startRole?: "manager" | "agent";
    onClose: () => void;
    onSaved: () => void;
  }
) {
  const { open, account, managers, viewerRole, token } = props;
  const isEdit = !!account;
  const [role, setRole] = useState<"manager" | "agent">("manager");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [managerId, setManagerId] = useState<string>("");
  const [zoneIds, setZoneIds] = useState<string[]>(["south"]);
  const [scopeMap, setScopeMap] = useState<ScopeMap>({});
  const [zones, setZones] = useState<ZonesResponse | null>(null);
  const [zonesLoading, setZonesLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  // Founder creating/editing a manager: agents to put under this manager
  const [teamAgentIds, setTeamAgentIds] = useState<number[]>([]);
  const [agentSearch, setAgentSearch] = useState("");

  useEffect(() => {
    if (!open) return;
    setFormError("");
    setAgentSearch("");
    setTeamAgentIds(
      account && account.role === "manager"
        ? managers.filter((m) => m.role === "agent" && !m.is_deleted && m.created_by === account.id).map((m) => m.id)
        : []
    );
    setPassword("");
    setShowPassword(false);
    if (account) {
      setRole(viewerRole === "founder" && props.startRole ? props.startRole : account.role);
      setUsername(account.username);
      setFullName(account.full_name);
      setPhone(account.phone || "");
      setEmail(account.email || "");
      setManagerId(account.created_by && account.created_by_role === "manager" ? String(account.created_by) : "");
      const saved = parseZoneIds(account.assigned_zone);
      // An agent has no territory yet; if the Founder promotes them, the picker starts on the busiest zone
      setZoneIds(account.role === "manager" ? (saved.length ? saved : ["all"]) : []);
      setScopeMap(account.role === "manager" ? scopeToMap(account.scope || []) : {});
    } else {
      setRole(viewerRole === "manager" ? "agent" : props.defaultRole || "manager");
      setUsername("");
      setFullName("");
      setPhone("");
      setEmail("");
      setManagerId(props.defaultManagerId ? String(props.defaultManagerId) : "");
      setZoneIds([]);
      setScopeMap({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, account]);

  useEffect(() => {
    if (!open || viewerRole !== "founder") return;
    setZonesLoading(true);
    panelFetch<ZonesResponse>("/api/panel/zones/", token)
      .then((data) => {
        setZones(data);
        // New manager: start on the zone with the most leads
        setZoneIds((current) => {
          if (current.length) return current;
          const best = [...data.zones].sort((a, b) => b.leads - a.leads)[0];
          if (best) {
            const map: ScopeMap = {};
            best.states.forEach((st) => {
              if (st.leads > 0) map[st.name] = { all: true, cities: [] };
            });
            setScopeMap(map);
            return [best.id];
          }
          return ["all"];
        });
      })
      .catch((err) => handleError(err, props, "Could not load zone data."))
      .finally(() => setZonesLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, viewerRole, token]);

  if (!open) return null;

  const close = () => {
    if (!saving) props.onClose();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!username.trim() || !fullName.trim()) {
      setFormError("Username and full name are required.");
      return;
    }
    if (!isEdit && password.trim().length < 6) {
      setFormError("Password must be at least 6 characters.");
      return;
    }
    if (isEdit && password && password.trim().length < 6) {
      setFormError("New password must be at least 6 characters.");
      return;
    }
    const scope = mapToScope(scopeMap);
    if (role === "manager" && viewerRole === "founder" && !zoneIds.includes("all") && scope.length === 0) {
      setFormError("Pick at least one zone and tick a state for this manager, or choose All India.");
      return;
    }

    const payload: any = {
      username: username.trim(),
      full_name: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
    };
    const roleChanged = isEdit && role !== account!.role;
    if (!isEdit || roleChanged) payload.role = role;
    if (password.trim()) payload.password = password.trim();
    if (role === "manager" && viewerRole === "founder") {
      payload.zone = zoneIds.includes("all") || zoneIds.length === 0 ? "all" : zoneIds.join(",");
      payload.scope = scope;
    }
    if (role === "agent" && viewerRole === "founder") {
      payload.created_by = managerId ? Number(managerId) : null;
    }

    setSaving(true);
    try {
      const saved = await panelFetch<TeamAccount>(isEdit ? `/api/admin/agents/${account!.id}/` : "/api/admin/agents/", token, {
        method: isEdit ? "PATCH" : "POST",
        body: payload,
      });
      let teamNote = "";
      if (role === "manager" && viewerRole === "founder" && saved?.id) {
        // Move ticked agents under this manager; unticked ones that were under it go back to the Founder
        const before = isEdit ? allAgents.filter((a) => a.created_by === saved.id).map((a) => a.id) : [];
        const moves = [
          ...teamAgentIds.filter((id) => !before.includes(id)).map((id) => ({ id, created_by: saved.id as number | null })),
          ...before.filter((id) => !teamAgentIds.includes(id)).map((id) => ({ id, created_by: null })),
        ];
        const results = await Promise.allSettled(
          moves.map((m) => panelFetch(`/api/admin/agents/${m.id}/`, token, { method: "PATCH", body: { created_by: m.created_by } }))
        );
        const failed = results.filter((r) => r.status === "rejected").length;
        if (moves.length) teamNote = failed ? ` ${moves.length - failed} of ${moves.length} agent moves saved.` : ` ${teamAgentIds.length} agent(s) under this manager.`;
      }
      const done = roleChanged
        ? `@${payload.username} is now ${role === "manager" ? "a Manager" : "an Agent"}.`
        : isEdit ? "Account updated." : `${role === "manager" ? "Manager" : "Agent"} @${payload.username} created.`;
      props.notify(done + teamNote, "success");
      props.onSaved();
      props.onClose();
    } catch (err: any) {
      if (err instanceof PanelAuthError) props.onAuthError(err);
      else setFormError(err?.message || "Could not save the account.");
    } finally {
      setSaving(false);
    }
  };

  const activeManagers = managers.filter((m) => m.role === "manager" && !m.is_deleted);
  const allAgents = managers.filter((m) => m.role === "agent" && !m.is_deleted && m.id !== account?.id);
  const roleChanging = isEdit && role !== account!.role;
  const teamUnderAccount = isEdit ? managers.filter((m) => m.role === "agent" && !m.is_deleted && m.created_by === account!.id).length : 0;
  const agentQuery = agentSearch.trim().toLowerCase();
  const shownAgents = agentQuery
    ? allAgents.filter((a) => `${a.username} ${a.full_name}`.toLowerCase().includes(agentQuery))
    : allAgents;
  const toggleAgent = (id: number) =>
    setTeamAgentIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  return (
    // No close-on-backdrop here: a stray click must not throw away a half-filled form
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 overflow-y-auto bg-slate-900/40 backdrop-blur-sm">
      <div
        className="relative w-full max-w-3xl bg-white border border-slate-300 rounded-3xl shadow-2xl overflow-hidden my-8 max-h-[92vh] flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        <div className="p-5 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600">
              {isEdit ? <UserCog className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {isEdit ? `Edit @${account!.username}` : viewerRole === "manager" ? "Create Agent" : "Create Team Account"}
              </h3>
              <p className="text-xs text-slate-500">
                {viewerRole === "manager"
                  ? "Agent logs in at /agent-panel and sees only leads you assign"
                  : "Managers log in at /admin-panel, agents at /agent-panel"}
              </p>
            </div>
          </div>
          <button type="button" onClick={close} className="p-2 text-slate-500 hover:text-slate-900 bg-slate-100 rounded-xl" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={submit} className="p-5 overflow-y-auto space-y-5 flex-1 text-slate-700">
          {viewerRole === "founder" && (
            // Label and role cards share one block: space-y-5 sets margin-bottom, so a negative margin here made them overlap
            <div className="space-y-2">
            {isEdit && (
              <p className="text-xs font-bold text-slate-700">Role <span className="font-normal text-slate-500">(switch to convert this account)</span></p>
            )}
            <div className="grid grid-cols-2 gap-3">
              {(["manager", "agent"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                    role === r
                      ? r === "manager"
                        ? "bg-blue-600/15 border-blue-500 ring-1 ring-blue-500"
                        : "bg-purple-600/15 border-purple-500 ring-1 ring-purple-500"
                      : "bg-slate-50 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${role === r ? (r === "manager" ? "bg-blue-500" : "bg-purple-500") + " text-slate-900" : "bg-slate-100 text-slate-500"}`}>
                    {r === "manager" ? <Shield className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">{r === "manager" ? "Manager (Zone Head)" : "Agent (Executive)"}</p>
                    <p className="text-[11px] text-slate-500">{r === "manager" ? "Sees only the territory you select" : "Sees only leads assigned to them"}</p>
                  </div>
                </button>
              ))}
            </div>
            </div>
          )}

          {roleChanging && (
            <div className="text-xs bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-3 space-y-1">
              <p className="font-bold">
                @{account!.username} will become {role === "manager" ? "a Manager" : "an Agent"} when you save.
              </p>
              <p>
                Same username and password; they will log in at {role === "manager" ? "/admin-panel" : "/agent-panel"} from now on.
                Leads already assigned to them stay with them.
              </p>
              {role === "manager" && <p>Choose their territory below.</p>}
              {role === "agent" && teamUnderAccount > 0 && (
                <p className="font-semibold">Their {teamUnderAccount} agent(s) will move back under the Founder.</p>
              )}
            </div>
          )}

          {role === "agent" && viewerRole === "founder" && (
            <div className="space-y-1.5 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-purple-600" /> Reports to Manager
              </label>
              <select value={managerId} onChange={(e) => setManagerId(e.target.value)} className={inputCls}>
                <option value="">Directly under Founder</option>
                {activeManagers.map((m) => (
                  <option key={m.id} value={m.id}>
                    @{m.username} — {m.full_name} ({m.zone_name})
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-500">The manager can assign their territory leads to this agent.</p>
            </div>
          )}

          {role === "manager" && viewerRole === "founder" && (
            <TerritoryPicker zones={zones} zoneIds={zoneIds} setZoneIds={setZoneIds} scopeMap={scopeMap} setScopeMap={setScopeMap} loading={zonesLoading} />
          )}

          {role === "manager" && viewerRole === "founder" && (
            <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between gap-3">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-blue-600" /> Agents under this manager
                  <span className="px-1.5 rounded-md bg-blue-100 text-blue-700 text-[10px]">{teamAgentIds.length} selected</span>
                </label>
                {allAgents.length > 6 && (
                  <input value={agentSearch} onChange={(e) => setAgentSearch(e.target.value)} placeholder="Search agents" className={`${inputCls} max-w-[180px] py-1.5`} />
                )}
              </div>
              {allAgents.length === 0 ? (
                <p className="text-[11px] text-slate-500">No agents yet. Create agents first, then tick them here.</p>
              ) : (
                <div className="max-h-56 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {shownAgents.map((a) => {
                    const checked = teamAgentIds.includes(a.id);
                    const underOther = a.created_by_role === "manager" && a.created_by !== account?.id;
                    return (
                      <label
                        key={a.id}
                        className={`flex items-start gap-2 p-2 rounded-xl border cursor-pointer text-xs ${checked ? "bg-blue-50 border-blue-300" : "bg-white border-slate-200 hover:border-slate-300"}`}
                      >
                        <input type="checkbox" checked={checked} onChange={() => toggleAgent(a.id)} className="mt-0.5 accent-blue-600" />
                        <span className="min-w-0">
                          <span className="block font-semibold text-slate-900 truncate">{a.full_name || a.username}</span>
                          <span className="block text-[10px] text-slate-500 truncate">
                            @{a.username}
                            {underOther ? ` · now under @${a.created_by_username}${checked ? " (will move)" : ""}` : ""}
                            {!a.is_active ? " · inactive" : ""}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
              <p className="text-[10px] text-slate-500">
                Ticked agents report to this manager. Their leads and history stay as they are; unticking one moves it back under the Founder.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Username <span className="text-red-600">*</span></label>
              <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. south_manager" className={inputCls} autoComplete="off" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <KeyRound className="w-3 h-3" />
                {isEdit ? "New password (blank = keep current)" : <>Password <span className="text-red-600">*</span></>}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isEdit ? "Changing it logs the user out" : "Min. 6 characters"}
                  className={`${inputCls} pr-10`}
                  autoComplete="new-password"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" aria-label="Show password">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">Full Name <span className="text-red-600">*</span></label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Rajesh Kumar" className={inputCls} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Phone</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className={inputCls} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@reluxelectric.com" className={inputCls} />
            </div>
          </div>

          {formError && <p className="text-xs text-rose-700 bg-rose-500/10 border border-rose-500/20 rounded-xl p-3">{formError}</p>}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button type="button" onClick={close} className="px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-100 text-slate-700 text-xs font-bold">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
              <span>{saving ? "Saving..." : isEdit ? "Save Changes" : role === "manager" ? "Create Manager & Assign Territory" : "Create Agent"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/** "Make Manager" on an agent, "Make Agent" on a manager (Founder only) */
export function ConvertRoleButton({ account, onClick }: { account: TeamAccount; onClick: () => void }) {
  const toManager = account.role === "agent";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-2 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 whitespace-nowrap ${
        toManager ? "bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100" : "bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100"
      }`}
      title={toManager ? `Convert @${account.username} to a Manager` : `Convert @${account.username} to an Agent`}
    >
      <ArrowLeftRight className="w-3.5 h-3.5" /> {toManager ? "Make Manager" : "Make Agent"}
    </button>
  );
}

// ─── Move to bin / delete forever dialogs ─────────────────────────────────────

export function BinDialog(
  props: CommonProps & {
    account: TeamAccount | null;
    assignees: TeamAccount[];
    onClose: () => void;
    onDone: () => void;
  }
) {
  const { account, assignees, token } = props;
  const [leadAction, setLeadAction] = useState<"keep" | "move">("keep");
  const [target, setTarget] = useState("");
  const [teamAction, setTeamAction] = useState<"keep" | "bin">("keep");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLeadAction("keep");
    setTarget("");
    setTeamAction("keep");
  }, [account]);

  if (!account) return null;
  const others = assignees.filter((a) => a.id !== account.id && a.is_active && !a.is_deleted);

  const submit = async () => {
    if (leadAction === "move" && !target) {
      props.notify("Choose who should get the leads.", "error");
      return;
    }
    setBusy(true);
    try {
      const res: any = await panelFetch(`/api/admin/agents/${account.id}/move_to_bin/`, token, {
        method: "POST",
        body: { reassign_to: leadAction === "move" ? target : "", team_action: teamAction },
      });
      props.notify(
        `@${account.username} moved to bin. ${res.leads_moved ? `${res.leads_moved} leads moved to @${target}.` : "Leads kept with this user."}`,
        "success"
      );
      props.onDone();
      props.onClose();
    } catch (err: any) {
      handleError(err, props, "Could not move to bin.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={() => !busy && props.onClose()}>
      <div className="w-full max-w-md bg-white border border-slate-300 rounded-3xl p-6 space-y-4" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-600">
            <Archive className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Move @{account.username} to Bin?</h3>
            <p className="text-xs text-slate-500">
              {account.full_name} ({account.role}) will be logged out and cannot login. You can restore anytime.
            </p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5 text-xs">
          <p className="font-bold text-slate-800">
            {account.lead_count > 0 ? `${account.lead_count} leads are assigned to this user` : "No leads are assigned to this user"}
          </p>
          {account.lead_count > 0 && (
            <>
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="radio" checked={leadAction === "keep"} onChange={() => setLeadAction("keep")} className="mt-0.5 accent-purple-500" />
                <span>
                  <span className="text-slate-900 font-semibold">Keep leads with this user</span>
                  <span className="block text-slate-500">Status, notes &amp; history stay as they are. Restore gives everything back.</span>
                </span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="radio" checked={leadAction === "move"} onChange={() => setLeadAction("move")} className="mt-0.5 accent-purple-500" />
                <span className="flex-1">
                  <span className="text-slate-900 font-semibold">Move leads to someone else</span>
                  {leadAction === "move" && (
                    <select value={target} onChange={(e) => setTarget(e.target.value)} className={`${inputCls} mt-1.5`}>
                      <option value="">Select person…</option>
                      {others.map((a) => (
                        <option key={a.id} value={a.username}>
                          @{a.username} — {a.full_name} ({a.role})
                        </option>
                      ))}
                    </select>
                  )}
                </span>
              </label>
            </>
          )}
        </div>

        {account.role === "manager" && account.team_count > 0 && props.viewerRole === "founder" && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5 text-xs">
            <p className="font-bold text-slate-800">{account.team_count} agents report to this manager</p>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" checked={teamAction === "keep"} onChange={() => setTeamAction("keep")} className="accent-purple-500" />
              <span className="text-slate-900">Keep agents active (Founder manages them)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" checked={teamAction === "bin"} onChange={() => setTeamAction("bin")} className="accent-purple-500" />
              <span className="text-slate-900">Move the agents to bin too</span>
            </label>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={props.onClose} disabled={busy} className="px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-300 text-slate-700 text-xs font-bold">
            Cancel
          </button>
          <button type="button" onClick={submit} disabled={busy} className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50">
            {busy ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Archive className="w-3.5 h-3.5" />}
            Move to Bin
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteForeverDialog(
  props: CommonProps & { account: TeamAccount | null; assignees: TeamAccount[]; onClose: () => void; onDone: () => void }
) {
  const { account, assignees, token } = props;
  const [target, setTarget] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => setTarget(""), [account]);
  if (!account) return null;
  const others = assignees.filter((a) => a.id !== account.id && a.is_active && !a.is_deleted);

  const submit = async () => {
    if (account.lead_count > 0 && !target) {
      props.notify("Choose who should get the leads first.", "error");
      return;
    }
    setBusy(true);
    try {
      const qs = account.lead_count > 0 ? `?reassign_to=${encodeURIComponent(target)}` : "";
      await panelFetch(`/api/admin/agents/${account.id}/${qs}`, token, { method: "DELETE" });
      props.notify(`@${account.username} deleted forever.`, "success");
      props.onDone();
      props.onClose();
    } catch (err: any) {
      handleError(err, props, "Could not delete the account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={() => !busy && props.onClose()}>
      <div className="w-full max-w-md bg-white border border-rose-500/40 rounded-3xl p-6 space-y-4" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <Trash2 className="w-5 h-5 text-rose-600" /> Delete @{account.username} forever?
        </h3>
        <p className="text-xs text-slate-500">This cannot be undone. Activity history is kept for audit.</p>
        {account.lead_count > 0 && (
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">{account.lead_count} leads are still assigned. Give them to:</label>
            <select value={target} onChange={(e) => setTarget(e.target.value)} className={inputCls}>
              <option value="">Select…</option>
              <option value="unassigned">Leave unassigned</option>
              {others.map((a) => (
                <option key={a.id} value={a.username}>
                  @{a.username} — {a.full_name} ({a.role})
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={props.onClose} disabled={busy} className="px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-300 text-slate-700 text-xs font-bold">
            Cancel
          </button>
          <button type="button" onClick={submit} disabled={busy} className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50">
            {busy ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
            Delete Forever
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Team directory with Active / Bin tabs ────────────────────────────────────

export function useTeamAccounts(token: string, onAuthError: (e: PanelAuthError) => void, notify: Notify) {
  const [active, setActive] = useState<TeamAccount[]>([]);
  const [binned, setBinned] = useState<TeamAccount[]>([]);
  const [loading, setLoading] = useState(false);

  const reload = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [a, b] = await Promise.all([
        panelFetch<TeamAccount[]>("/api/admin/agents/", token),
        panelFetch<TeamAccount[]>("/api/admin/agents/?bin=1", token),
      ]);
      setActive(Array.isArray(a) ? a : []);
      setBinned(Array.isArray(b) ? b : []);
    } catch (err: any) {
      if (err instanceof PanelAuthError) onAuthError(err);
      else notify(err?.message || "Could not load team accounts.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return { active, binned, loading, reload };
}

export function TeamDirectory(
  props: CommonProps & {
    team: ReturnType<typeof useTeamAccounts>;
    onCreate: () => void;
    onEdit: (acc: TeamAccount) => void;
    onBin: (acc: TeamAccount) => void;
    /** Founder only: open the form to turn an agent into a manager or back */
    onConvert?: (acc: TeamAccount) => void;
  }
) {
  const { team, viewerRole, token } = props;
  const [tab, setTab] = useState<"active" | "bin">("active");
  const [roleFilter, setRoleFilter] = useState<"all" | "manager" | "agent">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TeamAccount | null>(null);
  const [historyTarget, setHistoryTarget] = useState<TeamAccount | null>(null);

  const rows = useMemo(() => {
    const list = tab === "active" ? team.active : team.binned;
    const q = search.trim().toLowerCase();
    return list.filter((a) => {
      if (roleFilter !== "all" && a.role !== roleFilter) return false;
      if (tab === "active" && statusFilter === "active" && !a.is_active) return false;
      if (tab === "active" && statusFilter === "inactive" && a.is_active) return false;
      if (!q) return true;
      return [a.username, a.full_name, a.zone_name, a.created_by_username, a.phone, a.email].some((v) => (v || "").toLowerCase().includes(q));
    });
  }, [tab, team.active, team.binned, roleFilter, statusFilter, search]);

  const toggleActive = async (acc: TeamAccount) => {
    setBusyId(acc.id);
    try {
      await panelFetch(`/api/admin/agents/${acc.id}/`, token, { method: "PATCH", body: { is_active: !acc.is_active } });
      props.notify(acc.is_active ? `@${acc.username} deactivated — logged out and blocked.` : `@${acc.username} activated.`, acc.is_active ? "info" : "success");
      await team.reload();
    } catch (err: any) {
      handleError(err, props, "Could not update status.");
    } finally {
      setBusyId(null);
    }
  };

  const restore = async (acc: TeamAccount) => {
    setBusyId(acc.id);
    try {
      await panelFetch(`/api/admin/agents/${acc.id}/restore/`, token, { method: "POST", body: {} });
      props.notify(`@${acc.username} restored with ${acc.lead_count} leads.`, "success");
      await team.reload();
    } catch (err: any) {
      handleError(err, props, "Could not restore.");
    } finally {
      setBusyId(null);
    }
  };

  const managers = team.active.filter((a) => a.role === "manager").length;
  const agents = team.active.filter((a) => a.role === "agent").length;
  const inactive = team.active.filter((a) => !a.is_active).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: viewerRole === "founder" ? "Managers" : "My Agents", value: viewerRole === "founder" ? managers : agents, cls: "text-blue-700" },
          { label: "Agents", value: agents, cls: "text-purple-700", hide: viewerRole !== "founder" },
          { label: "Deactivated", value: inactive, cls: "text-amber-700" },
          { label: "In Bin", value: team.binned.length, cls: "text-rose-700" },
        ]
          .filter((c) => !c.hide)
          .map((c) => (
            <div key={c.label} className="bg-white border border-slate-200 rounded-2xl p-3.5">
              <p className="text-[11px] text-slate-500 font-semibold">{c.label}</p>
              <p className={`text-2xl font-extrabold ${c.cls}`}>{c.value}</p>
            </div>
          ))}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-white p-1 rounded-xl border border-slate-200">
            <button type="button" onClick={() => setTab("active")} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${tab === "active" ? "bg-purple-600 text-white" : "text-slate-500"}`}>
              <Users className="w-3.5 h-3.5" /> Team ({team.active.length})
            </button>
            <button type="button" onClick={() => setTab("bin")} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${tab === "bin" ? "bg-rose-600 text-white" : "text-slate-500"}`}>
              <Archive className="w-3.5 h-3.5" /> Bin ({team.binned.length})
            </button>
          </div>
          {viewerRole === "founder" && (
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as any)} className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900">
              <option value="all">All roles</option>
              <option value="manager">Managers</option>
              <option value="agent">Agents</option>
            </select>
          )}
          {tab === "active" && (
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)} className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900">
              <option value="all">Any status</option>
              <option value="active">Active</option>
              <option value="inactive">Deactivated</option>
            </select>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-60">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, zone, manager…" className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-purple-500" />
          </div>
          <button type="button" onClick={team.reload} className="p-2 bg-slate-100 border border-slate-300 rounded-xl text-slate-700" aria-label="Refresh team">
            <RefreshCw className={`w-4 h-4 ${team.loading ? "animate-spin" : ""}`} />
          </button>
          <button type="button" onClick={props.onCreate} className="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
            <UserPlus className="w-4 h-4" /> {viewerRole === "founder" ? "Create Account" : "Create Agent"}
          </button>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700 min-w-[760px]">
          <thead className="bg-white text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
            <tr>
              <th className="p-3">Account</th>
              <th className="p-3">{viewerRole === "founder" ? "Territory / Manager" : "Contact"}</th>
              <th className="p-3 text-center">Leads</th>
              <th className="p-3">{tab === "bin" ? "Moved to bin" : "Status"}</th>
              <th className="p-3">Last login</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500">
                  {tab === "bin" ? "Bin is empty." : "No accounts match the filter."}
                </td>
              </tr>
            ) : (
              rows.map((a) => (
                <tr key={a.id} className={`hover:bg-slate-50 ${tab === "active" && !a.is_active ? "opacity-60" : ""}`}>
                  <td className="p-3">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${a.role === "manager" ? "bg-blue-500/15 text-blue-700" : "bg-purple-500/15 text-purple-700"}`}>
                        {a.role === "manager" ? <Shield className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </span>
                      <div>
                        <p className="font-bold text-slate-900">{a.full_name}</p>
                        <p className="text-[11px] text-slate-500 font-mono">@{a.username} • {a.role}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    {viewerRole === "founder" ? (
                      a.role === "manager" ? (
                        <div>
                          <span className="inline-block px-2 py-0.5 rounded-lg bg-blue-500/10 border border-blue-500/25 text-blue-700 text-[11px] font-bold">{a.zone_name}</span>
                          <p className="text-[10px] text-slate-500 mt-1 max-w-[220px] truncate" title={a.scope.map((s) => (s.cities.length ? `${s.state} (${s.cities.join(", ")})` : s.state)).join("; ")}>
                            {a.scope.length ? a.scope.map((s) => (s.cities.length ? `${s.state} (${s.cities.length} cities)` : s.state)).join(", ") : "All states"}
                            {a.team_count > 0 && ` • ${a.team_count} agents`}
                          </p>
                        </div>
                      ) : a.created_by_role === "manager" ? (
                        <span className="text-[11px] text-amber-700">Manager: @{a.created_by_username}</span>
                      ) : (
                        <span className="text-[11px] text-slate-500">Founder direct</span>
                      )
                    ) : (
                      <div className="text-[11px]">
                        {a.phone && <p className="text-slate-700">{a.phone}</p>}
                        {a.email && <p className="text-slate-500">{a.email}</p>}
                        {!a.phone && !a.email && <span className="text-slate-400">—</span>}
                      </div>
                    )}
                  </td>
                  <td className="p-3 text-center font-bold text-slate-900">{a.lead_count}</td>
                  <td className="p-3">
                    {tab === "bin" ? (
                      <span className="text-[11px] text-rose-700">
                        {formatDate(a.deleted_at)}
                        {a.deleted_by_name && <span className="block text-slate-500">by {a.deleted_by_name}</span>}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleActive(a)}
                        disabled={busyId === a.id}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                          a.is_active ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/20" : "bg-amber-500/10 border-amber-500/30 text-amber-700 hover:bg-amber-500/20"
                        }`}
                        title={a.is_active ? "Click to deactivate (blocks login)" : "Click to activate"}
                      >
                        <Power className="w-3 h-3" />
                        {a.is_active ? "Active" : "Deactivated"}
                      </button>
                    )}
                  </td>
                  <td className="p-3 text-[11px] text-slate-500">{formatDate(a.last_login_at)}</td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button type="button" onClick={() => setHistoryTarget(a)} className="p-1.5 bg-white hover:bg-blue-500/20 text-slate-500 hover:text-blue-700 rounded-lg border border-slate-200" title="History: logins, changes, lead actions">
                        <History className="w-3.5 h-3.5" />
                      </button>
                      {tab === "active" ? (
                        <>
                          {props.onConvert && <ConvertRoleButton account={a} onClick={() => props.onConvert!(a)} />}
                          <button type="button" onClick={() => props.onEdit(a)} className="p-1.5 bg-white hover:bg-purple-500/20 text-slate-500 hover:text-purple-700 rounded-lg border border-slate-200" title="Edit / reset password">
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={() => props.onBin(a)} className="p-1.5 bg-white hover:bg-rose-500/20 text-slate-500 hover:text-rose-600 rounded-lg border border-slate-200" title="Move to bin">
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button type="button" onClick={() => restore(a)} disabled={busyId === a.id} className="px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 rounded-lg border border-emerald-500/30 text-[11px] font-bold flex items-center gap-1" title="Restore with all leads">
                            <ArchiveRestore className="w-3.5 h-3.5" /> Restore
                          </button>
                          <button type="button" onClick={() => setDeleteTarget(a)} className="p-1.5 bg-white hover:bg-rose-500/20 text-slate-500 hover:text-rose-600 rounded-lg border border-slate-200" title="Delete forever">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AccountHistoryModal token={token} account={historyTarget} onClose={() => setHistoryTarget(null)} onAuthError={props.onAuthError} />
      <DeleteForeverDialog {...props} account={deleteTarget} assignees={team.active} onClose={() => setDeleteTarget(null)} onDone={team.reload} />
    </div>
  );
}
