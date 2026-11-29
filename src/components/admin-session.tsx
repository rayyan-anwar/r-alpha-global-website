"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type AdminUser = { id: string; email: string; display_name: string; role: string | null; mfa_enabled: boolean };
type SessionContextValue = {
  token: string;
  user: AdminUser | null;
  login: (email: string, password: string, mfaCode?: string) => Promise<void>;
  logout: () => Promise<void>;
  request: <T>(path: string, init?: RequestInit) => Promise<T>;
};
const AdminSessionContext = createContext<SessionContextValue | null>(null);

function apiBase(): string | null {
  if (process.env.NEXT_PUBLIC_API_BASE_URL) return process.env.NEXT_PUBLIC_API_BASE_URL;
  if (process.env.NEXT_PUBLIC_API_PROXY_ENABLED === "true") return "";
  return process.env.NODE_ENV === "development" ? "http://localhost:8000" : null;
}

function apiUrl(base: string, path: string): string {
  const normalized = base.endsWith("/") ? base.slice(0, -1) : base;
  return normalized + path;
}

async function obtainCsrfToken(base: string): Promise<string> {
  const response = await fetch(apiUrl(base, "/api/auth/csrf"), {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Could not initialize secure admin session.");
  const result = await response.json() as { csrf_token?: string };
  if (!result.csrf_token) throw new Error("The API did not return a CSRF token.");
  return result.csrf_token;
}

export function AdminSessionProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState("");
  const [csrfToken, setCsrfToken] = useState("");
  const [user, setUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    const base = apiBase();
    if (base === null) return;
    let active = true;
    (async () => {
      try {
        const csrf = await obtainCsrfToken(base);
        if (!active) return;
        setCsrfToken(csrf);
        const response = await fetch(apiUrl(base, "/api/auth/me"), {
          credentials: "include",
          cache: "no-store",
        });
        if (response.ok && active) { setUser(await response.json() as AdminUser); setToken("cookie-session"); }
      } catch {
        if (active) { setUser(null); setToken(""); }
      }
    })();
    return () => { active = false; };
  }, []);

  const request = useCallback(async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
    const base = apiBase();
    if (base === null) throw new Error("Admin API is not configured.");
    const headers = new Headers(init.headers);
    const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData;
    if (!isFormData && init.body !== undefined) headers.set("Content-Type", "application/json");
    const method = (init.method ?? "GET").toUpperCase();
    let csrf = csrfToken;
    if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
      if (!csrf) csrf = await obtainCsrfToken(base);
      headers.set("X-CSRF-Token", csrf);
      if (!csrfToken) setCsrfToken(csrf);
    }
    const response = await fetch(apiUrl(base, path), {
      ...init,
      headers,
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) {
      const body = await response.json().catch(() => null) as { detail?: string } | null;
      throw new Error(body?.detail ?? "Admin request failed (" + response.status + ").");
    }
    if (response.status === 204) return undefined as T;
    return await response.json() as T;
  }, [csrfToken]);

  const login = useCallback(async (email: string, password: string, mfaCode?: string) => {
    const base = apiBase();
    if (base === null) throw new Error("Admin API is not configured.");
    const csrf = csrfToken || await obtainCsrfToken(base);
    const response = await fetch(apiUrl(base, "/api/auth/login"), {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
      credentials: "include",
      body: JSON.stringify({ email, password, ...(mfaCode ? { mfa_code: mfaCode } : {}) }),
      cache: "no-store",
    });
    if (!response.ok) {
      const body = await response.json().catch(() => null) as { detail?: string } | null;
      throw new Error(body?.detail ?? "Invalid credentials or sign-in unavailable.");
    }
    const result = await response.json() as { csrf_token?: string };
    if (!result.csrf_token) throw new Error("The API did not establish a secure session.");
    setCsrfToken(result.csrf_token);
    const profileResponse = await fetch(apiUrl(base, "/api/auth/me"), {
      credentials: "include",
      cache: "no-store",
    });
    if (!profileResponse.ok) throw new Error("Could not verify the administrator profile.");
    setUser(await profileResponse.json() as AdminUser);
    setToken("cookie-session");
  }, [csrfToken]);

  const logout = useCallback(async () => {
    try {
      await request<void>("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setToken("");
      setCsrfToken("");
    }
  }, [request]);

  const value = useMemo(() => ({ token, user, login, logout, request }), [token, user, login, logout, request]);
  return <AdminSessionContext.Provider value={value}>{children}</AdminSessionContext.Provider>;
}

export function useAdminSession() {
  const value = useContext(AdminSessionContext);
  if (!value) throw new Error("useAdminSession must be used inside AdminSessionProvider.");
  return value;
}
