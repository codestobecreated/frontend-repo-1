"use client";

/**
 * Installable panel app: "Install app" button, desktop notifications for new leads and
 * due follow-ups, and the count badge on the installed app icon.
 *
 * Notifications come from polling /api/panel/alerts/ every minute while the panel is open
 * (window, tab or installed app — minimised is fine). There is no push server, so nothing
 * arrives while the app is fully closed; on the next open it catches up ("3 new leads").
 */
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  AlarmClock,
  ArrowRightLeft,
  Hourglass,
  Bell,
  BellOff,
  BellRing,
  CheckCheck,
  CheckCircle2,
  Download,
  Inbox,
  Loader2,
  MessageSquare,
  ShieldAlert,
  UserCheck,
  UserCog,
  X,
} from "lucide-react";
import { panelFetch, PanelAuthError } from "./api";

type LeadRef = { lead_type: "franchise" | "zero_investment" | "contact"; id: number };

// ─── Service worker + install prompt ─────────────────────────────────────────

let deferredPrompt: any = null;
const installListeners = new Set<() => void>();

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e: any) => {
    e.preventDefault();
    deferredPrompt = e;
    installListeners.forEach((fn) => fn());
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    installListeners.forEach((fn) => fn());
  });
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true;
}

export function useServiceWorker(scope: string) {
  const [reg, setReg] = useState<ServiceWorkerRegistration | null>(null);
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/panel-sw.js", { scope }).then(setReg).catch(() => setReg(null));
  }, [scope]);
  return reg;
}

export function useInstallPrompt() {
  const [, force] = useState(0);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    setInstalled(isStandalone());
    const fn = () => {
      setInstalled(isStandalone());
      force((n) => n + 1);
    };
    installListeners.add(fn);
    return () => {
      installListeners.delete(fn);
    };
  }, []);
  const install = async () => {
    if (!deferredPrompt) return false;
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    deferredPrompt = null;
    force((n) => n + 1);
    return choice?.outcome === "accepted";
  };
  return { canInstall: !!deferredPrompt && !installed, installed, install };
}

// ─── Alerts (notifications + app badge) ──────────────────────────────────────

export interface FeedItem {
  id: string;
  kind: string;
  title: string;
  body: string;
  reason: string;
  at: string;
  actor: string;
  lead: LeadRef | null;
  pinned?: boolean;
}

export function usePanelAlerts({
  token,
  storageKey,
  panelPath,
  registration,
  onOpenLead,
  onNewLeads,
}: {
  token: string;
  /** Per user, e.g. "agent:ravi" — keeps "already notified / read" state across reloads */
  storageKey: string;
  panelPath: string;
  registration: ServiceWorkerRegistration | null;
  onOpenLead?: (lead: LeadRef) => void;
  /** Called when new leads arrive so the page can refresh its lists */
  onNewLeads?: () => void;
}) {
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const [dueCount, setDueCount] = useState(0);
  const [feed, setFeed] = useState<{ escalations: FeedItem[]; pinned: FeedItem[]; items: FeedItem[] } | null>(null);
  const [escalationCount, setEscalationCount] = useState(0);
  const [lastRead, setLastRead] = useState<string>("");
  const openLeadRef = useRef(onOpenLead);
  const newLeadsRef = useRef(onNewLeads);
  openLeadRef.current = onOpenLead;
  newLeadsRef.current = onNewLeads;
  const readKey = `relux_notifications_read:${storageKey}`;

  useEffect(() => {
    setPermission(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
  }, []);

  useEffect(() => {
    try {
      setLastRead(localStorage.getItem(readKey) || "");
    } catch {}
  }, [readKey]);

  // Clicking a notification focuses the panel and opens that lead
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const handler = (e: MessageEvent) => {
      if (e.data?.type === "open-lead" && e.data.lead) openLeadRef.current?.(e.data.lead);
    };
    navigator.serviceWorker.addEventListener("message", handler);
    return () => navigator.serviceWorker.removeEventListener("message", handler);
  }, []);

  const show = async (title: string, body: string, tag: string, lead?: LeadRef) => {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const options: any = {
      body,
      tag,
      icon: "/panel-app/icon-192.png",
      badge: "/panel-app/badge-96.png",
      data: { url: panelPath, lead },
    };
    try {
      if (registration) await registration.showNotification(title, options);
      else {
        const n = new Notification(title, options);
        n.onclick = () => {
          window.focus();
          if (lead) openLeadRef.current?.(lead);
          n.close();
        };
      }
    } catch {
      // Notifications blocked by the OS / browser — the bell list still works
    }
  };

  const loadFeed = async () => {
    try {
      const d = await panelFetch<{ now: string; escalations?: FeedItem[]; pinned: FeedItem[]; items: FeedItem[] }>("/api/panel/notifications/", token);
      setFeed({ escalations: d.escalations || [], pinned: d.pinned || [], items: d.items || [] });
      setEscalationCount((d.escalations || []).length);
      // First visit on this device: older activity is shown but not counted as unread
      if (!localStorage.getItem(readKey)) {
        const start = d.now || new Date().toISOString();
        localStorage.setItem(readKey, start);
        setLastRead(start);
      }
    } catch {
      // retried on the next poll
    }
  };

  useEffect(() => {
    if (!token) return;
    const sinceKey = `relux_alerts_since:${storageKey}`;
    const notifiedKey = `relux_alerts_notified:${storageKey}`;
    const escalatedKey = `relux_alerts_escalated:${storageKey}`;
    let alive = true;

    const poll = async () => {
      try {
        const since = localStorage.getItem(sinceKey);
        const data: any = await panelFetch(`/api/panel/alerts/${since ? `?since=${encodeURIComponent(since)}` : ""}`, token);
        if (!alive) return;
        localStorage.setItem(sinceKey, data.now);

        // New leads (assigned to me / arrived in my territory) → desktop notification
        const fresh = data.new_leads || [];
        if (fresh.length) {
          newLeadsRef.current?.();
          if (fresh.length === 1) {
            const l = fresh[0];
            show("New lead", `${l.name}${l.city ? ` · ${l.city}` : ""}`, `lead-${l.lead_type}-${l.id}`, { lead_type: l.lead_type, id: l.id });
          } else {
            show(`${fresh.length} new leads`, fresh.slice(0, 3).map((l: any) => l.name).join(", ") + (fresh.length > 3 ? "…" : ""), "leads-batch");
          }
        }

        // Follow-ups due today (badge) — notify once each, when its time comes
        const due = data.due_follow_ups || [];
        setDueCount(due.length);
        let notified: number[] = [];
        try {
          notified = JSON.parse(localStorage.getItem(notifiedKey) || "[]");
        } catch {}
        const now = Date.now();
        const reached = due.filter((n: any) => new Date(n.follow_up_at).getTime() <= now && !notified.includes(n.id));
        for (const n of reached) {
          const when = new Date(n.follow_up_at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
          await show(`Follow-up due · ${n.lead?.name || "Lead"}`, `${when} — ${n.text}`, `followup-${n.id}`, { lead_type: n.lead_type, id: n.lead_id });
        }
        if (reached.length) {
          const keep = [...notified, ...reached.map((n: any) => n.id)].slice(-300);
          localStorage.setItem(notifiedKey, JSON.stringify(keep));
        }

        // Manager / Founder escalations: lead not picked up within the hour, follow-up missed
        const escalations = data.escalations || [];
        setEscalationCount(escalations.length);
        let escalated: string[] = [];
        try {
          escalated = JSON.parse(localStorage.getItem(escalatedKey) || "[]");
        } catch {}
        const fresh_esc = escalations.filter((e: any) => !escalated.includes(e.id));
        if (fresh_esc.length === 1) {
          const e = fresh_esc[0];
          await show(`⚠ ${e.title}`, `${e.body}\n${e.reason}`, e.id, e.lead || undefined);
        } else if (fresh_esc.length > 1) {
          await show(`⚠ ${fresh_esc.length} leads need attention`, fresh_esc.slice(0, 3).map((e: any) => `${e.title}: ${e.body}`).join("\n"), "escalations-batch");
        }
        if (fresh_esc.length) {
          const keep = [...escalated, ...fresh_esc.map((e: any) => e.id)].slice(-500);
          localStorage.setItem(escalatedKey, JSON.stringify(keep));
        }
      } catch (err) {
        // 401 is handled by the page's session watcher; other errors just retry next minute
        if (!(err instanceof PanelAuthError)) return;
      }
      if (alive) loadFeed();
    };

    poll();
    const timer = setInterval(poll, 60000);
    const onVisible = () => document.visibilityState === "visible" && poll();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, storageKey, registration]);

  const unread = (feed?.items || []).filter((i) => !lastRead || i.at > lastRead).length;
  const markAllRead = () => {
    const latest = feed?.items[0]?.at || new Date().toISOString();
    setLastRead(latest);
    try {
      localStorage.setItem(readKey, latest);
    } catch {}
  };

  // Number on the installed app icon (Windows taskbar / macOS dock): due follow-ups + escalations + unread notifications
  const badge = dueCount + escalationCount + unread;
  useEffect(() => {
    const nav: any = navigator;
    if (!nav.setAppBadge) return;
    if (badge > 0) nav.setAppBadge(badge).catch(() => {});
    else nav.clearAppBadge?.().catch(() => {});
  }, [badge]);
  useEffect(() => {
    document.title = document.title.replace(/^\(\d+\) /, "");
    if (badge > 0) document.title = `(${badge}) ${document.title}`;
  }, [badge]);

  const requestPermission = async () => {
    if (typeof Notification === "undefined") return;
    const p = await Notification.requestPermission();
    setPermission(p);
    if (p === "granted") show("Notifications on", "You'll get alerts for new leads and follow-ups.", "welcome");
  };

  return {
    permission, requestPermission, dueCount, escalationCount, unread, badge, feed, lastRead, markAllRead, reloadFeed: loadFeed,
    openLead: (lead: LeadRef) => openLeadRef.current?.(lead),
  };
}

// ─── UI ──────────────────────────────────────────────────────────────────────

const KIND_STYLE: Record<string, { icon: React.ElementType; cls: string; label: string }> = {
  new_lead: { icon: Inbox, cls: "bg-emerald-50 text-emerald-600", label: "New lead" },
  assigned_to_me: { icon: UserCheck, cls: "bg-blue-50 text-blue-600", label: "Assigned to you" },
  assigned: { icon: ArrowRightLeft, cls: "bg-blue-50 text-blue-600", label: "Assignment" },
  status: { icon: CheckCircle2, cls: "bg-violet-50 text-violet-600", label: "Status" },
  note: { icon: MessageSquare, cls: "bg-amber-50 text-amber-600", label: "Note" },
  follow_up_done: { icon: CheckCircle2, cls: "bg-emerald-50 text-emerald-600", label: "Follow-up" },
  follow_up_overdue: { icon: AlarmClock, cls: "bg-rose-50 text-rose-600", label: "Overdue" },
  sla_pickup: { icon: Hourglass, cls: "bg-rose-100 text-rose-700", label: "Not picked up" },
  sla_followup: { icon: AlarmClock, cls: "bg-rose-100 text-rose-700", label: "Follow-up missed" },
  follow_up_today: { icon: AlarmClock, cls: "bg-amber-50 text-amber-600", label: "Today" },
  security: { icon: ShieldAlert, cls: "bg-rose-50 text-rose-600", label: "Security" },
  account: { icon: UserCog, cls: "bg-slate-100 text-slate-600", label: "Account" },
  export: { icon: Download, cls: "bg-slate-100 text-slate-600", label: "Export" },
};

function ago(iso: string) {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 0) {
    return new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
  }
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

function FeedRow({ item, unread, onClick }: { item: FeedItem; unread: boolean; onClick?: () => void }) {
  const style = KIND_STYLE[item.kind] || KIND_STYLE.account;
  const Icon = style.icon;
  const Comp: any = onClick ? "button" : "div";
  return (
    <Comp type={onClick ? "button" : undefined} onClick={onClick} className={`w-full text-left flex items-start gap-3 px-4 py-3 ${onClick ? "hover:bg-slate-50" : ""} ${unread ? "bg-blue-50/40" : ""}`}>
      <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${style.cls}`}>
        <Icon className="w-4 h-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-900 truncate">{item.title}</span>
          <span className="text-[11px] text-slate-400 shrink-0">{ago(item.at)}</span>
        </span>
        <span className="block text-xs text-slate-700 line-clamp-2">{item.body}</span>
        <span className="block text-[11px] text-slate-500 mt-0.5">Why: {item.reason}</span>
      </span>
      {unread && <span className="w-2 h-2 rounded-full bg-blue-600 mt-2 shrink-0" aria-label="Unread" />}
    </Comp>
  );
}

/** Header buttons: Install app + notification bell with the "what happened & why" list. */
export function AppHeaderActions({
  alerts,
  install,
}: {
  alerts: ReturnType<typeof usePanelAlerts>;
  install: ReturnType<typeof useInstallPrompt>;
}) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    alerts.reloadFeed();
    const onDown = (e: MouseEvent) => boxRef.current && !boxRef.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const items = (alerts.feed?.items || []).filter((i) => filter === "all" || !alerts.lastRead || i.at > alerts.lastRead);
  const pinned = alerts.feed?.pinned || [];
  const escalations = alerts.feed?.escalations || [];
  const bellTitle = `Notifications${alerts.badge ? ` (${alerts.badge})` : ""}`;

  const openItem = (item: FeedItem) => {
    if (!item.lead) return;
    setOpen(false);
    alerts.openLead(item.lead);
  };

  return (
    <>
      {install.canInstall && (
        <button type="button" onClick={install.install} className="hidden md:inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold" title="Install as an app on this laptop">
          <Download className="w-4 h-4" /> Install app
        </button>
      )}
      <div className="relative" ref={boxRef}>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className={`relative p-2.5 rounded-xl border ${open ? "border-slate-400 bg-slate-50" : "border-slate-200 hover:bg-slate-50"} text-slate-600`}
          title={bellTitle}
          aria-label={bellTitle}
          aria-expanded={open}
        >
          {alerts.badge > 0 ? <BellRing className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
          {alerts.badge > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
              {alerts.badge > 99 ? "99+" : alerts.badge}
            </span>
          )}
        </button>

        {open && (
          <div className="absolute right-0 mt-2 w-[min(92vw,400px)] bg-white border border-slate-200 rounded-2xl shadow-2xl z-[95] overflow-hidden" role="dialog" aria-label="Notifications">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-slate-900">Notifications</p>
                <p className="text-[11px] text-slate-500">
                  {alerts.unread} unread{alerts.dueCount ? ` · ${alerts.dueCount} follow-up${alerts.dueCount === 1 ? "" : "s"} due today` : ""}
                  {alerts.escalationCount ? ` · ${alerts.escalationCount} need attention` : ""}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <div className="inline-flex p-0.5 bg-slate-100 rounded-lg text-[11px] font-semibold">
                  <button type="button" onClick={() => setFilter("all")} className={`px-2.5 py-1 rounded-md ${filter === "all" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}>All</button>
                  <button type="button" onClick={() => setFilter("unread")} className={`px-2.5 py-1 rounded-md ${filter === "unread" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}>Unread</button>
                </div>
                {alerts.unread > 0 && (
                  <button type="button" onClick={alerts.markAllRead} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100" title="Mark all as read" aria-label="Mark all as read">
                    <CheckCheck className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {alerts.permission !== "granted" && alerts.permission !== "unsupported" && (
              <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-100 flex items-center justify-between gap-2 text-xs text-amber-800">
                <span className="flex items-center gap-1.5"><BellOff className="w-3.5 h-3.5" />{alerts.permission === "denied" ? "Desktop pop-ups are blocked in browser settings." : "Desktop pop-ups are off."}</span>
                {alerts.permission === "default" && (
                  <button type="button" onClick={alerts.requestPermission} className="font-semibold underline">Turn on</button>
                )}
              </div>
            )}

            <div className="max-h-[70vh] overflow-y-auto divide-y divide-slate-100">
              {!alerts.feed ? (
                <div className="py-10 flex justify-center text-slate-400"><Loader2 className="w-5 h-5 animate-spin" /></div>
              ) : (
                <>
                  {escalations.length > 0 && (
                    <div className="bg-rose-50/50">
                      <p className="px-4 pt-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-rose-600">Needs attention ({escalations.length})</p>
                      {escalations.map((i) => <FeedRow key={i.id} item={i} unread={false} onClick={i.lead ? () => openItem(i) : undefined} />)}
                    </div>
                  )}
                  {pinned.length > 0 && (
                    <div>
                      <p className="px-4 pt-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">Follow-ups to do</p>
                      {pinned.map((i) => <FeedRow key={i.id} item={i} unread={false} onClick={i.lead ? () => openItem(i) : undefined} />)}
                    </div>
                  )}
                  <div>
                    {pinned.length > 0 && <p className="px-4 pt-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">Activity</p>}
                    {items.length === 0 ? (
                      <p className="px-4 py-8 text-center text-sm text-slate-500">{filter === "unread" ? "You're all caught up." : "No activity in the last 14 days."}</p>
                    ) : (
                      items.map((i) => (
                        <FeedRow key={i.id} item={i} unread={!alerts.lastRead || i.at > alerts.lastRead} onClick={i.lead ? () => openItem(i) : undefined} />
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/** One-time banner after login: install the app + turn on notifications. */
export function InstallBanner({
  appName,
  alerts,
  install,
}: {
  appName: string;
  alerts: ReturnType<typeof usePanelAlerts>;
  install: ReturnType<typeof useInstallPrompt>;
}) {
  const key = `relux_install_banner_hidden:${appName}`;
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    try {
      setHidden(localStorage.getItem(key) === "1");
    } catch {
      setHidden(false);
    }
  }, [key]);

  const needsInstall = install.canInstall;
  const needsNotify = alerts.permission === "default";
  if (hidden || (!needsInstall && !needsNotify)) return null;

  const dismiss = () => {
    setHidden(true);
    try {
      localStorage.setItem(key, "1");
    } catch {}
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
      <Image src="/panel-app/icon-192.png" alt="" width={192} height={192} className="w-11 h-11 rounded-xl shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-slate-900">{needsInstall ? `Install ${appName} on this laptop` : "Turn on notifications"}</p>
        <p className="text-xs text-slate-600 mt-0.5">
          {needsInstall
            ? "Opens like an app with the Relux logo. Shows a count on the icon for today's follow-ups and new leads."
            : "Get an alert when a new lead comes in and when a follow-up is due."}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {needsInstall && (
          <button type="button" onClick={install.install} className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center gap-2">
            <Download className="w-4 h-4" /> Install
          </button>
        )}
        {needsNotify && (
          <button type="button" onClick={alerts.requestPermission} className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center gap-2">
            <Bell className="w-4 h-4" /> Allow notifications
          </button>
        )}
        <button type="button" onClick={dismiss} className="p-2 rounded-xl text-slate-500 hover:bg-white" aria-label="Hide">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
