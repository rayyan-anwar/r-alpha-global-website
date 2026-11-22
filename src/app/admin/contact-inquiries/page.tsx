"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAdminSession } from "@/components/admin-session";

type Inquiry = { id: string; name: string; email: string; topic: string; message: string; status: "new" | "reviewing" | "responded" | "archived"; created_at: string };
type ResponseData = { items: Inquiry[]; total: number; limit: number; offset: number };
const statuses = ["new", "reviewing", "responded", "archived"] as const;

export default function ContactInquiriesAdmin() {
  const { token, user, request } = useAdminSession();
  const [status, setStatus] = useState("all");
  const [data, setData] = useState<ResponseData | null>(null);
  const [error, setError] = useState("");
  const [offset, setOffset] = useState(0);
  const [busy, setBusy] = useState("");
  const load = useCallback(async () => {
    const query = new URLSearchParams({ limit: "25", offset: String(offset) });
    if (status !== "all") query.set("status", status);
    setData(await request<ResponseData>("/api/admin/contact-inquiries?" + query.toString()));
  }, [request, offset, status]);
  useEffect(() => { if (token) load().catch(e => setError(e instanceof Error ? e.message : "Could not load inquiries.")); }, [token, load]);
  async function changeStatus(id: string, next: string) {
    setBusy(id); setError("");
    try { await request("/api/admin/contact-inquiries/" + id + "/status", { method: "PATCH", body: JSON.stringify({ status: next }) }); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Status update failed."); }
    finally { setBusy(""); }
  }

  return <main className="profile-shell">
    <Link href="/admin" className="profile-back">← Admin workspace</Link>
    <div className="profile-kicker">ADMIN · CONTACT MANAGEMENT</div>
    <h1>Contact inbox.</h1>
    <p className="profile-intro">Review website inquiries and update their workflow status. Only Super Admin and Website Admin roles can change status.</p>
    {!token ? <div className="admin-warning">Sign in to view private inquiries. <Link href="/admin/login">Open admin sign in</Link></div> : <>
      <div className="admin-warning">Signed in as {user?.display_name} · {user?.role}. Inquiry messages contain personal data; access only when needed for the request.</div>
      <label>Filter by status <select value={status} onChange={e => { setOffset(0); setStatus(e.target.value); }}><option value="all">All statuses</option>{statuses.map(x => <option key={x} value={x}>{x}</option>)}</select></label>
      {error && <p className="form-notice" role="alert">{error}</p>}
      {!data ? <p>Loading inquiries…</p> : <>
        <p>{data.total} inquiry/inquiries</p>
        <div className="admin-list">{data.items.map(item => <article key={item.id} className="admin-inquiry-row">
          <span>{item.status.toUpperCase()}</span><b>{item.topic}</b>
          <small>{item.name} · {item.email} · {new Date(item.created_at).toLocaleString()}</small>
          <p>{item.message}</p>
          {user?.role === "super_admin" || user?.role === "website_admin" ? <label>Workflow status <select value={item.status} disabled={busy === item.id} onChange={e => changeStatus(item.id, e.target.value)}>{statuses.map(x => <option key={x} value={x}>{x}</option>)}</select></label> : null}
        </article>)}</div>
        <div className="admin-user-actions"><button type="button" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - 25))}>Previous</button><button type="button" disabled={offset + data.items.length >= data.total} onClick={() => setOffset(offset + 25)}>Next</button></div>
      </>}
    </>}
  </main>;
}
