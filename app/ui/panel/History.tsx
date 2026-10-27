"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRightLeft,
  CheckCircle2,
  History as HistoryIcon,
  KeyRound,
  LogIn,
  MessageSquare,
  PlusCircle,
  Power,
  RefreshCw,
  Archive,
  ArchiveRestore,
  ShieldAlert,
  UserCog,
  UserPlus,
  X,
} from "lucide-react";
import { panelFetch, PanelAuthError } from "./api";

export interface HistoryEntry {
  id: number;
  enquiry_type: string;
  enquiry_id: number;
  enquiry_title: string;
  action: string;
  performed_by: string;
  timestamp: string;
  details: string;
}

const ACTIONS: Record<string, { label: string; icon: React.ElementType; cls: string }> = {
  created: { label: "Lead received", icon: PlusCircle, cls: "text-emerald-600 bg-emerald-500/10 border-emerald-500/30" },
  assigned: { label: "Assigned", icon: ArrowRightLeft, cls: "text-blue-600 bg-blue-500/10 border-blue-500/30" },
  bulk_assigned: { label: "Bulk assigned", icon: ArrowRightLeft, cls: "text-blue-600 bg-blue-500/10 border-blue-500/30" },
  reassigned: { label: "Reassigned", icon: ArrowRightLeft, cls: "text-blue-600 bg-blue-500/10 border-blue-500/30" },
  status_changed: { label: "Status changed", icon: CheckCircle2, cls: "text-purple-600 bg-purple-500/10 border-purple-500/30" },
  note_added: { label: "Note", icon: MessageSquare, cls: "text-amber-600 bg-amber-500/10 border-amber-500/30" },
  follow_up_done: { label: "Follow-up done", icon: CheckCircle2, cls: "text-emerald-600 bg-emerald-500/10 border-emerald-500/30" },
  follow_up_reopened: { label: "Follow-up reopened", icon: ArrowRightLeft, cls: "text-amber-600 bg-amber-500/10 border-amber-500/30" },
  follow_up_rescheduled: { label: "Follow-up rescheduled", icon: ArrowRightLeft, cls: "text-blue-600 bg-blue-500/10 border-blue-500/30" },
  login: { label: "Logged in", icon: LogIn, cls: "text-emerald-600 bg-emerald-500/10 border-emerald-500/30" },
  login_failed: { label: "Failed login", icon: ShieldAlert, cls: "text-rose-600 bg-rose-500/10 border-rose-500/30" },
  account_created: { label: "Account created", icon: UserPlus, cls: "text-emerald-600 bg-emerald-500/10 border-emerald-500/30" },
  agent_created: { label: "Account created", icon: UserPlus, cls: "text-emerald-600 bg-emerald-500/10 border-emerald-500/30" },
  account_updated: { label: "Account updated", icon: UserCog, cls: "text-blue-600 bg-blue-500/10 border-blue-500/30" },
  account_activated: { label: "Activated", icon: Power, cls: "text-emerald-600 bg-emerald-500/10 border-emerald-500/30" },
  account_deactivated: { label: "Deactivated", icon: Power, cls: "text-amber-600 bg-amber-500/10 border-amber-500/30" },
  account_binned: { label: "Moved to bin", icon: Archive, cls: "text-rose-600 bg-rose-500/10 border-rose-500/30" },
  account_restored: { label: "Restored", icon: ArchiveRestore, cls: "text-emerald-600 bg-emerald-500/10 border-emerald-500/30" },
  account_deleted: { label: "Deleted", icon: Archive, cls: "text-rose-600 bg-rose-500/10 border-rose-500/30" },
  exported: { label: "Exported CSV", icon: KeyRound, cls: "text-slate-500 bg-slate-500/10 border-slate-500/30" },
};

function formatWhen(ts: string) {
  const d = new Date(ts);
  if (isNaN(d.getTime())) return ts;
  return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function Timeline({ entries, showSubject = false }: { entries: HistoryEntry[]; showSubject?: boolean }) {
  if (entries.length === 0) {
    return <p className="text-xs text-slate-500 py-3">No history recorded yet.</p>;
  }
  return (
    <ol className="relative border-l border-slate-200 ml-3 space-y-3">
      {entries.map((h) => {
        const meta = ACTIONS[h.action] || { label: h.action.replace(/_/g, " "), icon: HistoryIcon, cls: "text-slate-500 bg-slate-500/10 border-slate-500/30" };
        const Icon = meta.icon;
        return (
          <li key={h.id} className="ml-5">
            <span className={`absolute -left-3 flex items-center justify-center w-6 h-6 rounded-full border ${meta.cls}`}>
              <Icon className="w-3 h-3" />
            </span>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="text-xs font-bold text-slate-800">{meta.label}</span>
              <span className="text-[11px] text-slate-500">
                {formatWhen(h.timestamp)} • by <span className="font-semibold text-slate-500">{h.performed_by}</span>
              </span>
            </div>
            {showSubject && h.enquiry_type !== "system" && <p className="text-[11px] text-slate-500">{h.enquiry_title}</p>}
            {h.details && <p className="text-xs text-slate-500 mt-0.5 whitespace-pre-wrap break-words">{h.details.replace(/^Note added: /, "")}</p>}
          </li>
        );
      })}
    </ol>
  );
}

/** Timeline of one lead: received, assignments, status changes and every note. */
export function LeadHistory({
  token,
  leadType,
  leadId,
  refreshKey,
  onAuthError,
}: {
  token: string;
  leadType: "franchise" | "zero_investment" | "contact";
  leadId: number;
  refreshKey?: unknown;
  onAuthError: (err: PanelAuthError) => void;
}) {
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    setError("");
    panelFetch<{ history: HistoryEntry[] }>(`/api/panel/lead-history/${leadType}/${leadId}/`, token)
      .then((d) => alive && setEntries(d.history))
      .catch((err) => {
        if (!alive) return;
        if (err instanceof PanelAuthError) onAuthError(err);
        else setError(err?.message || "Could not load history.");
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, leadType, leadId, refreshKey]);

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
        <HistoryIcon className="w-3.5 h-3.5" /> Lead History
      </h4>
      {error ? (
        <p className="text-xs text-rose-600">{error}</p>
      ) : entries === null ? (
        <RefreshCw className="w-4 h-4 animate-spin text-slate-500" />
      ) : (
        <Timeline entries={entries} />
      )}
    </div>
  );
}

/** Modal with everything done to an account and everything it did. */
export function AccountHistoryModal({
  token,
  account,
  onClose,
  onAuthError,
}: {
  token: string;
  account: { id: number; username: string; full_name: string } | null;
  onClose: () => void;
  onAuthError: (err: PanelAuthError) => void;
}) {
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!account) return;
    setEntries(null);
    setError("");
    panelFetch<HistoryEntry[]>(`/api/admin/agents/${account.id}/history/`, token)
      .then(setEntries)
      .catch((err) => {
        if (err instanceof PanelAuthError) onAuthError(err);
        else setError(err?.message || "Could not load history.");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account, token]);

  if (!account) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-xl bg-white border border-slate-300 rounded-3xl p-6 space-y-4 max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <HistoryIcon className="w-5 h-5 text-purple-600" /> History: {account.full_name}
            </h3>
            <p className="text-xs text-slate-500">@{account.username} • logins, account changes and lead actions</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 text-slate-500 hover:text-slate-900 bg-slate-100 rounded-xl" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="overflow-y-auto pr-1 flex-1">
          {error ? (
            <p className="text-xs text-rose-600">{error}</p>
          ) : entries === null ? (
            <RefreshCw className="w-4 h-4 animate-spin text-slate-500" />
          ) : (
            <Timeline entries={entries} showSubject />
          )}
        </div>
      </div>
    </div>
  );
}
