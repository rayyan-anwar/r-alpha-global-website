"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type AdminUser = { id: string; email: string; display_name: string; role: string | null; mfa_enabled: boolean };
type SessionContextValue = {
  token: string;
  user: AdminUser | null;
  login: (email: string, password: string, mfaCode?: string) => Promise<void>;
  logout: () => void;
  request: <T>(path: string, init?: RequestInit) => Promise<T>;
};
const AdminSessionContext = createContext<SessionContextValue | null>(null);

export function AdminSessionProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState("");
  const [user, setUser] = useState<AdminUser | null>(null);
  const request = useCallback(async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
    const base = process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!base) throw new Error("Admin API is not configured.");
    if (!token) throw new Error("Sign in to access the admin API.");
    const headers = new Headers(init.headers);
    headers.set("Content-Type", "application/json");
    headers.set("Authorization", "Bearer " + token);
    const response = await fetch(base.replace(/\/$/, "") + path, { ...init, headers, cache: "no-store" });
    if (!response.ok) {
      const body = await response.json().catch(() => null) as { detail?: string } | null;
      throw new Error(body?.detail ?? "Admin request failed (" + response.status + ").");
    }
    if (response.status === 204) return undefined as T;
    return await response.json() as T;
  }, [token]);

  const login = useCallback(async (email: string, password: string, mfaCode?: string) => {
    const base = process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!base) throw new Error("Admin API is not configured.");
    const response = await fetch(base.replace(/\/$/, "") + "/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, ...(mfaCode ? { mfa_code: mfaCode } : {}) }), cache: "no-store",
    });
    if (!response.ok) {
      const body = await response.json().catch(() => null) as { detail?: string } | null;
      throw new Error(body?.detail ?? "Invalid credentials or sign-in unavailable.");
    }
    const result = await response.json() as { access_token?: string };
    if (!result.access_token) throw new Error("The API returned no access token.");
    const profileResponse = await fetch(base.replace(/\/$/, "") + "/api/auth/me", {
      headers: { Authorization: "Bearer " + result.access_token }, cache: "no-store",
    });
    if (!profileResponse.ok) throw new Error("Could not verify the administrator profile.");
    setToken(result.access_token);
    setUser(await profileResponse.json() as AdminUser);
  }, []);

  const logout = useCallback(async () => {
    const activeToken = token;
    try {
      const base = process.env.NEXT_PUBLIC_API_BASE_URL;
      if (base && activeToken) await fetch(base.replace(/\/$/, "") + "/api/auth/logout", {
        method: "POST", headers: { Authorization: "Bearer " + activeToken }, cache: "no-store",
      });
    } finally { setToken(""); setUser(null); }
  }, [token]);

  const value = useMemo(() => ({ token, user, login, logout, request }), [token, user, login, logout, request]);
  return <AdminSessionContext.Provider value={value}>{children}</AdminSessionContext.Provider>;
}
export function useAdminSession() {
  const value = useContext(AdminSessionContext);
  if (!value) throw new Error("useAdminSession must be used inside AdminSessionProvider.");
  return value;
}
