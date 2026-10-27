"use client";

/**
 * Lead notes with follow-up date & time (stored in the LeadNote table),
 * plus the "Follow-ups" card that lists what is overdue / due today / coming up.
 */
import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from "react";
import { AlarmClock, BellRing, CalendarClock, CheckCircle2, Circle, Loader2, MessageSquarePlus, Phone, StickyNote } from "lucide-react";
import { panelFetch, PanelAuthError } from "./api";

export interface LeadNoteItem {
  id: number;
  lead_type: "franchise" | "zero_investment" | "contact";
  lead_id: number;
  text: string;
  follow_up_at: string | null;
  is_done: boolean;
  done_at: string | null;
  created_by_name: string;
  created_at: string;
  lead?: { name: string; phone: string; city: string; state: string; status: string; assigned_to: string | null };
}

// ─── date helpers (all in the viewer's local time) ───────────────────────────

const pad = (n: number) => String(n).padStart(2, "0");
export const toLocalInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

function at(daysFromToday: number, hour: number, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function quickPicks() {
  const now = new Date();
  const inOneHour = new Date(now.getTime() + 60 * 60 * 1000);
  inOneHour.setSeconds(0, 0);
  const picks = [{ label: "In 1 hour", date: inOneHour }];
  if (now.getHours() < 17) picks.push({ label: "Today 6 PM", date: at(0, 18) });
  picks.push({ label: "Tomorrow 10 AM", date: at(1, 10) }, { label: "In 3 days", date: at(3, 10) }, { label: "Next week", date: at(7, 10) });
  return picks;
}

export function followUpState(iso: string | null, done = false): "done" | "overdue" | "today" | "upcoming" | "none" {
  if (!iso) return "none";
  if (done) return "done";
  const d = new Date(iso);
  const now = new Date();
  if (d.getTime() < now.getTime()) return "overdue";
  if (d.toDateString() === now.toDateString()) return "today";
  return "upcoming";
}

export function formatFollowUp(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(now.getDate() + 1);
  const time = d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
  if (d.toDateString() === now.toDateString()) return `Today, ${time}`;
  if (d.toDateString() === tomorrow.toDateString()) return `Tomorrow, ${time}`;
  return `${d.toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short", year: d.getFullYear() === now.getFullYear() ? undefined : "numeric" })}, ${time}`;
}

const STATE_STYLE = {
  overdue: "bg-rose-50 text-rose-700 ring-rose-200",
  today: "bg-amber-50 text-amber-700 ring-amber-200",
  upcoming: "bg-blue-50 text-blue-700 ring-blue-200",
  done: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  none: "",
};

export function FollowUpBadge({ iso, done }: { iso: string; done?: boolean }) {
  const state = followUpState(iso, done);
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ring-1 ring-inset ${STATE_STYLE[state]}`}>
      {state === "overdue" ? <BellRing className="w-3 h-3" /> : <CalendarClock className="w-3 h-3" />}
      {state === "overdue" ? "Overdue · " : state === "done" ? "Done · " : ""}
      {formatFollowUp(iso)}
    </span>
  );
}

// ─── Notes inside the lead drawer ────────────────────────────────────────────

export interface LeadNotesHandle {
  /** Saves the typed note (+ follow-up) if there is one. Returns false if it could not be saved. */
  savePending: () => Promise<boolean>;
}

/** Quick chips + date/time box used for new notes and for changing a note's reminder. */
function ReminderPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const picks = useMemo(quickPicks, []);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {picks.map((p) => {
          const v = toLocalInput(p.date);
          const on = value === v;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => onChange(v)}
              aria-pressed={on}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${on ? "bg-slate-900 border-slate-900 text-white" : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"}`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="datetime-local"
          value={value}
          min={toLocalInput(new Date())}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
          aria-label="Follow-up date and time"
        />
        {value && (
          <button type="button" onClick={() => onChange("")} className="text-xs font-semibold text-slate-500 hover:text-slate-900">Clear</button>
        )}
      </div>
    </div>
  );
}

const isPast = (local: string) => !!local && new Date(local).getTime() < Date.now() - 60000;

export const LeadNotes = forwardRef<LeadNotesHandle, {
  token: string;
  leadType: "franchise" | "zero_investment" | "contact";
  leadId: number;
  onAuthError: (err: PanelAuthError) => void;
  notify: (m: string, t?: "success" | "error" | "info") => void;
  /** Called after a note is added / changed (so lists & history can refresh). */
  onChanged?: (latestText?: string) => void;
  /** Tells the drawer there is typed-but-unsaved note text or reminder. */
  onPendingChange?: (pending: boolean) => void;
}>(function LeadNotes({ token, leadType, leadId, onAuthError, notify, onChanged, onPendingChange }, ref) {
  const [notes, setNotes] = useState<LeadNoteItem[] | null>(null);
  const [text, setText] = useState("");
  const [followUp, setFollowUp] = useState(""); // datetime-local value
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  const load = () =>
    panelFetch<{ notes: LeadNoteItem[] }>(`/api/panel/lead-notes/${leadType}/${leadId}/`, token)
      .then((d) => setNotes(d.notes))
      .catch((err) => (err instanceof PanelAuthError ? onAuthError(err) : notify(err?.message || "Could not load notes.", "error")));

  useEffect(() => {
    setNotes(null);
    setText("");
    setFollowUp("");
    setEditingId(null);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, leadType, leadId]);

  const pending = text.trim() !== "" || followUp !== "";
  useEffect(() => onPendingChange?.(pending), [pending, onPendingChange]);

  const add = async (): Promise<boolean> => {
    if (!text.trim()) {
      notify(followUp ? "Write a note for this reminder first." : "Write the note first.", "error");
      return false;
    }
    if (isPast(followUp)) {
      notify("Follow-up time is in the past.", "error");
      return false;
    }
    setSaving(true);
    try {
      const body: any = { text: text.trim() };
      if (followUp) body.follow_up_at = new Date(followUp).toISOString();
      const res = await panelFetch<{ note: LeadNoteItem }>(`/api/panel/lead-notes/${leadType}/${leadId}/`, token, { method: "POST", body });
      setNotes((prev) => [res.note, ...(prev || [])]);
      notify(res.note.follow_up_at ? `Note saved — follow-up ${formatFollowUp(res.note.follow_up_at)}.` : "Note saved.", "success");
      setText("");
      setFollowUp("");
      onChanged?.(res.note.text);
      return true;
    } catch (err: any) {
      if (err instanceof PanelAuthError) onAuthError(err);
      else notify(err?.message || "Could not save the note.", "error");
      return false;
    } finally {
      setSaving(false);
    }
  };

  useImperativeHandle(ref, () => ({ savePending: async () => (pending ? add() : true) }));

  const patchNote = async (note: LeadNoteItem, body: any, okMessage?: string) => {
    setBusyId(note.id);
    try {
      const res = await panelFetch<{ note: LeadNoteItem }>(`/api/panel/notes/${note.id}/`, token, { method: "PATCH", body });
      setNotes((prev) => (prev || []).map((n) => (n.id === note.id ? res.note : n)));
      if (okMessage) notify(okMessage, "success");
      onChanged?.();
      return true;
    } catch (err: any) {
      if (err instanceof PanelAuthError) onAuthError(err);
      else notify(err?.message || "Could not update.", "error");
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const saveReminder = async (note: LeadNoteItem) => {
    if (isPast(editValue)) return notify("Follow-up time is in the past.", "error");
    const ok = await patchNote(
      note,
      { follow_up_at: editValue ? new Date(editValue).toISOString() : null },
      editValue ? `Reminder set — ${formatFollowUp(new Date(editValue).toISOString())}.` : "Reminder removed."
    );
    if (ok) setEditingId(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-slate-900 flex items-center gap-2"><StickyNote className="w-4 h-4 text-amber-500" /> Notes & follow-ups</p>
        {notes && <span className="text-xs text-slate-500">{notes.length} note{notes.length === 1 ? "" : "s"}</span>}
      </div>

      {/* Add a note */}
      <div className="space-y-2.5">
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What happened? What should be done next?"
          className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-slate-400 resize-none"
        />
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
          <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
            <AlarmClock className="w-3.5 h-3.5" /> When to follow up / message the client <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <ReminderPicker value={followUp} onChange={setFollowUp} />
          {followUp && (
            <p className={`text-[11px] ${isPast(followUp) ? "text-rose-600" : "text-slate-600"}`}>
              Reminder: <b>{formatFollowUp(new Date(followUp).toISOString())}</b>
              {isPast(followUp) && " — this time has already passed"}
            </p>
          )}
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] text-amber-700">{pending ? "Not saved yet — click Add note (or Save changes)." : ""}</p>
          <button type="button" onClick={add} disabled={saving || !text.trim()} className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-40 shrink-0">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquarePlus className="w-4 h-4" />}
            Add note
          </button>
        </div>
      </div>

      {/* Notes list */}
      {notes === null ? (
        <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
      ) : notes.length === 0 ? (
        <p className="text-xs text-slate-500">No notes yet. Add the first one above.</p>
      ) : (
        <ul className="space-y-2">
          {notes.map((n) => (
            <li key={n.id} className={`rounded-xl border p-3 ${n.follow_up_at && !n.is_done && followUpState(n.follow_up_at) === "overdue" ? "border-rose-200 bg-rose-50/40" : "border-slate-200"}`}>
              <div className="flex items-start gap-2.5">
                {n.follow_up_at ? (
                  <button type="button" onClick={() => patchNote(n, { is_done: !n.is_done })} disabled={busyId === n.id} className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-600" title={n.is_done ? "Mark as not done" : "Mark follow-up as done"} aria-label="Toggle follow-up done">
                    {busyId === n.id ? <Loader2 className="w-4 h-4 animate-spin" /> : n.is_done ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Circle className="w-4 h-4" />}
                  </button>
                ) : (
                  <StickyNote className="w-4 h-4 mt-0.5 shrink-0 text-slate-300" />
                )}
                <div className="min-w-0 flex-1">
                  <p className={`text-sm whitespace-pre-wrap break-words ${n.is_done ? "text-slate-400 line-through" : "text-slate-800"}`}>{n.text}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
                    {n.follow_up_at && <FollowUpBadge iso={n.follow_up_at} done={n.is_done} />}
                    <span>
                      {n.created_by_name} · {new Date(n.created_at).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit", hour12: true })}
                    </span>
                    {editingId !== n.id && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(n.id);
                          setEditValue(n.follow_up_at ? toLocalInput(new Date(n.follow_up_at)) : "");
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
                      >
                        <AlarmClock className="w-3 h-3" /> {n.follow_up_at ? "Change reminder" : "Set reminder"}
                      </button>
                    )}
                  </div>
                  {editingId === n.id && (
                    <div className="mt-2 rounded-lg bg-slate-50 border border-slate-200 p-2.5 space-y-2">
                      <ReminderPicker value={editValue} onChange={setEditValue} />
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setEditingId(null)} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-white">Cancel</button>
                        <button type="button" onClick={() => saveReminder(n)} disabled={busyId === n.id || (!editValue && !n.follow_up_at)} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold disabled:opacity-40">
                          {busyId === n.id ? "Saving…" : editValue ? "Save reminder" : "Remove reminder"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});

// ─── Follow-ups card for the Agent / Manager dashboards ──────────────────────

export function FollowUpsCard({
  token,
  refreshKey,
  showAssignee,
  onOpen,
  onAuthError,
  notify,
}: {
  token: string;
  refreshKey?: unknown;
  showAssignee?: boolean;
  onOpen: (note: LeadNoteItem) => void;
  onAuthError: (err: PanelAuthError) => void;
  notify: (m: string, t?: "success" | "error" | "info") => void;
}) {
  const [items, setItems] = useState<LeadNoteItem[] | null>(null);
  const [tab, setTab] = useState<"due" | "upcoming">("due");
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = () =>
    panelFetch<{ follow_ups: LeadNoteItem[] }>("/api/panel/follow-ups/", token)
      .then((d) => setItems(d.follow_ups))
      .catch((err) => (err instanceof PanelAuthError ? onAuthError(err) : notify(err?.message || "Could not load follow-ups.", "error")));

  useEffect(() => {
    if (!token) return;
    load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, refreshKey]);

  const groups = useMemo(() => {
    const overdue: LeadNoteItem[] = [];
    const today: LeadNoteItem[] = [];
    const upcoming: LeadNoteItem[] = [];
    (items || []).forEach((n) => {
      const s = followUpState(n.follow_up_at);
      if (s === "overdue") overdue.push(n);
      else if (s === "today") today.push(n);
      else upcoming.push(n);
    });
    return { overdue, today, upcoming };
  }, [items]);

  const markDone = async (n: LeadNoteItem) => {
    setBusyId(n.id);
    try {
      await panelFetch(`/api/panel/notes/${n.id}/`, token, { method: "PATCH", body: { is_done: true } });
      setItems((prev) => (prev || []).filter((x) => x.id !== n.id));
      notify("Follow-up marked as done.", "success");
    } catch (err: any) {
      if (err instanceof PanelAuthError) onAuthError(err);
      else notify(err?.message || "Could not update.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const dueCount = groups.overdue.length + groups.today.length;
  const list = tab === "due" ? [...groups.overdue, ...groups.today] : groups.upcoming;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <AlarmClock className="w-4 h-4 text-amber-500" /> Follow-ups
          {groups.overdue.length > 0 && <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11px]">{groups.overdue.length} overdue</span>}
        </p>
        <div className="inline-flex p-0.5 bg-slate-100 rounded-lg text-xs font-semibold">
          <button type="button" onClick={() => setTab("due")} className={`px-3 py-1.5 rounded-md ${tab === "due" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}>
            Due now ({dueCount})
          </button>
          <button type="button" onClick={() => setTab("upcoming")} className={`px-3 py-1.5 rounded-md ${tab === "upcoming" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}>
            Upcoming ({groups.upcoming.length})
          </button>
        </div>
      </div>
      {items === null ? (
        <div className="py-8 flex justify-center text-slate-400"><Loader2 className="w-5 h-5 animate-spin" /></div>
      ) : list.length === 0 ? (
        <p className="px-5 py-6 text-sm text-slate-500 text-center">
          {tab === "due" ? "Nothing due right now. 🎉" : "No follow-ups planned for the next 30 days."}
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
          {list.map((n) => (
            <li key={n.id} className="px-4 sm:px-5 py-3 flex items-start gap-3 hover:bg-slate-50/70">
              <button type="button" onClick={() => markDone(n)} disabled={busyId === n.id} className="mt-0.5 text-slate-400 hover:text-emerald-600 shrink-0" title="Mark as done" aria-label="Mark follow-up as done">
                {busyId === n.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Circle className="w-4 h-4" />}
              </button>
              <button type="button" onClick={() => onOpen(n)} className="flex-1 min-w-0 text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">{n.lead?.name}</span>
                  <FollowUpBadge iso={n.follow_up_at!} />
                  {showAssignee && <span className="text-[11px] text-slate-500">→ {n.lead?.assigned_to || "Unassigned"}</span>}
                </div>
                <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">{n.text}</p>
              </button>
              {n.lead?.phone && (
                <a href={`tel:${n.lead.phone}`} className="p-2 rounded-lg border border-slate-200 text-emerald-700 hover:bg-emerald-50 shrink-0" title="Call" aria-label={`Call ${n.lead.name}`}>
                  <Phone className="w-3.5 h-3.5" />
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
