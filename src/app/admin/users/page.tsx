"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAdminSession } from "@/components/admin-session";

type AdminUser = { id: string; email: string; display_name: string; role: string | null; is_active: boolean; mfa_enabled: boolean; created_at: string };
type UserResponse = { items: AdminUser[]; total: number; limit: number; offset: number };
const roles = ["super_admin", "website_admin", "product_admin", "content_editor", "hr_admin", "media_admin", "analyst"];

export default function UsersAdmin() {
  const { token, user, request } = useAdminSession();
  const [data, setData] = useState<UserResponse | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [offset, setOffset] = useState(0);
  const load = useCallback(async () => {
    const result = await request<UserResponse>("/api/admin/users?limit=25&offset=" + offset);
    setData(result);
  }, [request, offset]);
  useEffect(() => { if (token) load().catch(e => setError(e instanceof Error ? e.message : "Could not load users.")); }, [token, load]);
  async function update(id: string, path: string, body: object) {
    setBusyId(id); setError("");
    try { await request("/api/admin/users/" + id + "/" + path, { method: "PATCH", body: JSON.stringify(body) }); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Update failed."); }
    finally { setBusyId(""); }
  }

  return <main className="profile-shell">
    <Link href="/admin" className="profile-back">← Admin workspace</Link>
    <div className="profile-kicker">ADMIN · ACCESS GOVERNANCE</div>
    <h1>Users &amp; roles.</h1>
    <p className="profile-intro">Live user directory from the protected admin API. Role changes and access controls require Super Admin permissions.</p>
    {!token ? <div className="admin-warning">Sign in first to load administrator records. <Link href="/admin/login">Open admin sign in</Link></div> : <>
      <div className="admin-warning">Signed in as {user?.display_name} · {user?.role}. MFA status is shown per account; TOTP setup is available in the Security Centre.</div>
      {error && <p className="form-notice" role="alert">{error}</p>}
      {!data ? <p>Loading users…</p> : <>
        <p>{data.total} account(s) · Showing {data.items.length} on this page</p>
        <div className="admin-list">{data.items.map(item => <article key={item.id} className="admin-user-row">
          <span>{item.is_active ? "ACTIVE" : "DISABLED"}</span>
          <b>{item.display_name}</b>
          <small>{item.email} · {item.role ?? "No role"} · MFA {item.mfa_enabled ? "enabled" : "not enabled"}</small>
          {user?.role === "super_admin" ? <div className="admin-user-actions">
            <label>Role <select value={item.role ?? ""} disabled={busyId === item.id} onChange={e => update(item.id, "role", { role_name: e.target.value })}>{roles.map(role => <option key={role} value={role}>{role.replaceAll("_", " ")}</option>)}</select></label>
            <button type="button" disabled={busyId === item.id || item.id === user.id} onClick={() => update(item.id, "access", { is_active: !item.is_active })}>{busyId === item.id ? "Saving…" : item.is_active ? "Deactivate" : "Reactivate"}</button>
          </div> : null}
        </article>)}</div>
        <div className="admin-user-actions">
          <button type="button" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - 25))}>Previous</button>
          <button type="button" disabled={offset + data.items.length >= data.total} onClick={() => setOffset(offset + 25)}>Next</button>
        </div>
      </>}
    </>}
  </main>;
}
