import { useEffect, useRef } from "react";
import { BASE_URL } from "@/app/ui/baceurl";

/** Thrown when the backend rejects the session (expired, deactivated, moved to bin, password changed). */
export class PanelAuthError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.code = code;
  }
}

export interface PanelUser {
  id: number;
  username: string;
  full_name: string;
  role: "founder" | "manager" | "agent";
  email?: string | null;
  phone?: string | null;
  created_by?: number | null;
  created_by_name?: string | null;
  zone: string;
  zone_name: string;
  scope: { state: string; cities: string[] }[];
  states: string[];
  all_india: boolean;
}

export interface ZoneCity {
  name: string;
  leads: number;
}

export interface ZoneState {
  name: string;
  leads: number;
  new: number;
  cities: ZoneCity[];
}

export interface ZoneData {
  id: string;
  name: string;
  states: ZoneState[];
  state_count: number;
  city_count: number;
  leads: number;
  new: number;
}

export interface ZonesResponse {
  zones: ZoneData[];
  unmapped: ZoneState[];
  total_leads: number;
}

/** Fetch a panel API path with the signed token. Returns parsed JSON (or null for 204). */
export async function panelFetch<T = any>(
  path: string,
  token: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: options.method || "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  let data: any = null;
  if (res.status !== 204) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  }
  if (res.status === 401) {
    throw new PanelAuthError(data?.error || "Session expired. Please login again.", data?.code || "login_required");
  }
  if (!res.ok) {
    const err: any = new Error(data?.error || data?.detail || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data as T;
}

export async function panelLogin(portal: "founder" | "admin" | "agent", username: string, password: string) {
  const res = await fetch(`${BASE_URL}/api/${portal}/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  let data: any = {};
  try {
    data = await res.json();
  } catch {}
  if (!res.ok) {
    throw new Error(data?.error || "Login failed. Please try again.");
  }
  return data as { token: string; user: PanelUser };
}

/**
 * Re-checks the session every minute (and when the tab regains focus) so a user who is
 * deactivated or moved to the bin is logged out even if they leave the panel open.
 */
export function useSessionWatch(token: string, onAuthError: (err: PanelAuthError) => void) {
  const handler = useRef(onAuthError);
  handler.current = onAuthError;
  useEffect(() => {
    if (!token) return;
    const check = () => {
      panelFetch("/api/auth/me/", token).catch((err) => {
        if (err instanceof PanelAuthError) handler.current(err);
      });
    };
    const timer = setInterval(check, 60000);
    window.addEventListener("focus", check);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", check);
    };
  }, [token]);
}

/** Messages shown on the login screen after the backend ends a session. */
export function sessionEndMessage(code: string, fallback: string) {
  switch (code) {
    case "account_inactive":
      return "Your account has been deactivated. Contact your Founder / Manager.";
    case "account_binned":
    case "account_deleted":
      return "Your account has been removed. Contact your Founder.";
    case "password_changed":
      return "Your password was changed. Please login with the new password.";
    case "session_expired":
      return "Session expired. Please login again.";
    default:
      return fallback;
  }
}
