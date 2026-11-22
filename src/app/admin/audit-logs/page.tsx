"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAdminSession } from "@/components/admin-session";

type AuditItem = { id: string; actor_user_id: string | null; action: string; resource_type: string; resource_id: string | null; details: Record<string, unknown>; created_at: string };
type AuditResponse = { items: AuditItem[]; total: number; limit: number; offset: number };

export default function AuditLogsAdmin() {
  const { token, request } = useAdminSession();
  const [action, setAction] = useState("");
  const [resource, setResource] = useState("");
  const [data, setData] = useState<AuditResponse | null>(null);
  const [error, setError] = useState("");
  const [offset, setOffset] = useState(0);
  const load = useCallback(async () => {
    const query = new URLSearchParams({ limit: "50", offset: String(offset) });
    if (action.trim()) query.set("action", action.trim());
    if (resource.trim()) query.set("resource_type", resource.trim());
    setData(await request<AuditResponse>("/api/admin/audit-logs?" + query.toString()));
  }, [request, offset, action, resource]);
  useEffect(() => { if (token) load().catch(e => setError(e instanceof Error ? e.message : "Could not load audit logs.")); }, [token, load]);

  return <main className="profile-shell">
    <Link href="/admin" className="profile-back">← Admin workspace</Link>
    <div className="profile-kicker">ADMIN · SECURITY &amp; ACCOUNTABILITY</div>
    <h1>Audit logs.</h1>
    <p className="profile-intro">Read-only record of administrative activity. Available to Super Admin, Website Admin and Analyst roles.</p>
    {!token ? <div className="admin-warning">Sign in to view audit records. <Link href="/admin/login">Open admin sign in</Link></div> : <>
      <div className="admin-user-actions"><label>Action <input value={action} onChange={e => { setOffset(0); setAction(e.target.value); }} placeholder="e.g. user.role_update"/></label><label>Resource type <input value={resource} onChange={e => { setOffset(0); setResource(e.target.value); }} placeholder="e.g. user"/></label></div>
      {error && <p className="form-notice" role="alert">{error}</p>}
      {!data ? <p>Loading audit records…</p> : <>
        <p>{data.total} matching event(s)</p>
        <div className="admin-list">{data.items.map(item => <article key={item.id}>
          <span>{item.action}</span><b>{item.resource_type}{item.resource_id ? " · " + item.resource_id : ""}</b>
          <small>{new Date(item.created_at).toLocaleString()} · Actor {item.actor_user_id ?? "system"}</small>
          <pre>{JSON.stringify(item.details, null, 2)}</pre>
        </article>)}</div>
        <div className="admin-user-actions"><button type="button" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - 50))}>Previous</button><button type="button" disabled={offset + data.items.length >= data.total} onClick={() => setOffset(offset + 50)}>Next</button></div>
      </>}
    </>}
  </main>;
}
