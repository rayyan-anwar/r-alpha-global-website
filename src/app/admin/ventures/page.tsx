"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAdminSession } from "@/components/admin-session";

type Venture = { id: string; slug: string; name: string; summary: string; category: string; stage: string; website_url: string | null };
const stages = ["concept", "planning", "in_development", "internal_testing", "beta", "live", "paused", "archived"];

export default function VenturesAdmin() {
  const { token, user, request } = useAdminSession();
  const [items, setItems] = useState<Venture[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const load = useCallback(async () => setItems(await request<Venture[]>("/api/admin/ventures")), [request]);
  useEffect(() => { if (token) load().catch(e => setError(e instanceof Error ? e.message : "Could not load ventures.")); }, [token, load]);

  async function updateStage(item: Venture, stage: string) {
    setBusy(item.id); setError("");
    try { await request("/api/admin/ventures/" + item.id, { method: "PATCH", body: JSON.stringify({ stage }) }); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Venture update failed."); }
    finally { setBusy(""); }
  }

  const canEdit = ["super_admin", "website_admin", "product_admin"].includes(user?.role ?? "");
  return <main className="profile-shell">
    <Link href="/admin" className="profile-back">← Admin workspace</Link>
    <div className="profile-kicker">ADMIN · ECOSYSTEM RECORDS</div>
    <h1>Venture manager.</h1>
    <p className="profile-intro">Live ecosystem records from the protected API. Lifecycle updates are audited. Stage labels describe project status, not legal entity status.</p>
    {!token ? <div className="admin-warning">Sign in to view venture records. <Link href="/admin/login">Open admin sign in</Link></div> : <>
      {error && <p className="form-notice" role="alert">{error}</p>}
      <div className="admin-list">{items.map(item => <article className="admin-user-row" key={item.id}>
        <span>{item.stage.replaceAll("_", " ").toUpperCase()}</span><b>{item.name}</b><small>/{item.slug} · {item.category} · {item.summary}</small>
        {canEdit && <label>Lifecycle stage <select value={item.stage} disabled={busy === item.id} onChange={e => updateStage(item, e.target.value)}>{stages.map(stage => <option key={stage} value={stage}>{stage.replaceAll("_", " ")}</option>)}</select></label>}
      </article>)}</div>
    </>}
  </main>;
}
