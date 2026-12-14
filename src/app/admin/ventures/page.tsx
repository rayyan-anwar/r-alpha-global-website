"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAdminSession } from "@/components/admin-session";

type Venture = { id: string; slug: string; name: string; summary: string; category: string; stage: string; website_url: string | null };
type Draft = { slug: string; name: string; summary: string; category: string; stage: string; website_url: string };
const stages = ["concept", "planning", "in_development", "internal_testing", "beta", "live", "paused", "archived"];
const emptyDraft: Draft = { slug: "", name: "", summary: "", category: "technology", stage: "planning", website_url: "" };

export default function VenturesAdmin() {
  const { token, user, request } = useAdminSession();
  const [items, setItems] = useState<Venture[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const canEdit = ["super_admin", "website_admin", "product_admin"].includes(user?.role ?? "");

  const load = useCallback(async () => setItems(await request<Venture[]>("/api/admin/ventures")), [request]);
  useEffect(() => { if (token) load().catch(e => setError(e instanceof Error ? e.message : "Could not load ventures.")); }, [token, load]);

  function beginEdit(item: Venture) {
    setEditingId(item.id);
    setCreateOpen(false);
    setDraft({ slug: item.slug, name: item.name, summary: item.summary, category: item.category, stage: item.stage, website_url: item.website_url ?? "" });
    setError(""); setNotice("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(editingId || "create"); setError(""); setNotice("");
    const payload: Record<string, string> = { slug: draft.slug, name: draft.name, summary: draft.summary, category: draft.category, stage: draft.stage };
    if (draft.website_url.trim()) payload.website_url = draft.website_url.trim();
    try {
      if (editingId) {
        const editable = { name: payload.name, summary: payload.summary, category: payload.category, stage: payload.stage, ...(payload.website_url ? { website_url: payload.website_url } : {}) };
        await request("/api/admin/ventures/" + editingId, { method: "PATCH", body: JSON.stringify(editable) });
        setNotice("Venture details updated.");
      } else {
        await request("/api/admin/ventures", { method: "POST", body: JSON.stringify(payload) });
        setNotice("Venture added to the ecosystem.");
      }
      setEditingId(""); setCreateOpen(false); setDraft(emptyDraft); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Venture could not be saved."); }
    finally { setBusy(""); }
  }

  async function updateStage(item: Venture, stage: string) {
    setBusy(item.id); setError(""); setNotice("");
    try { await request("/api/admin/ventures/" + item.id, { method: "PATCH", body: JSON.stringify({ stage }) }); setNotice(item.name + " stage updated."); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Venture update failed."); }
    finally { setBusy(""); }
  }

  const editor = (isCreate: boolean) => <form className="contact-form venture-admin-editor" onSubmit={submit}>
    <h2>{isCreate ? "Add a venture" : "Edit venture details"}</h2>
    <label>Venture name<input required minLength={2} maxLength={180} value={draft.name} onChange={e => setDraft(v => ({ ...v, name: e.target.value }))} /></label>
    <label>URL slug<input required minLength={2} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" disabled={!isCreate} value={draft.slug} onChange={e => setDraft(v => ({ ...v, slug: e.target.value.toLowerCase() }))} placeholder="example-venture" /></label>
    <label>Category<input required maxLength={80} value={draft.category} onChange={e => setDraft(v => ({ ...v, category: e.target.value }))} /></label>
    <label>Summary<textarea rows={3} maxLength={4000} value={draft.summary} onChange={e => setDraft(v => ({ ...v, summary: e.target.value }))} /></label>
    <label>Lifecycle stage<select value={draft.stage} onChange={e => setDraft(v => ({ ...v, stage: e.target.value }))}>{stages.map(stage => <option key={stage} value={stage}>{stage.replaceAll("_", " ")}</option>)}</select></label>
    <label>Official website URL<input type="url" maxLength={500} value={draft.website_url} onChange={e => setDraft(v => ({ ...v, website_url: e.target.value }))} placeholder="https://example.com" /></label>
    <div className="venture-admin-actions"><button type="submit" disabled={!!busy}>{busy ? "Saving…" : isCreate ? "Create venture" : "Save changes"}</button><button type="button" className="secondary" onClick={() => { setCreateOpen(false); setEditingId(""); setDraft(emptyDraft); }}>Cancel</button></div>
  </form>;

  return <main className="profile-shell">
    <Link href="/admin" className="profile-back">← Admin workspace</Link>
    <div className="profile-kicker">ADMIN · ECOSYSTEM RECORDS</div>
    <h1>Venture manager.</h1>
    <p className="profile-intro">Manage the public venture directory. Changes are saved through the protected API and recorded in the audit log. Archiving keeps a record instead of permanently deleting it.</p>
    {!token ? <div className="admin-warning">Sign in to manage venture records. <Link href="/admin/login">Open admin sign in</Link></div> : <>
      {error && <p className="form-notice" role="alert">{error}</p>}
      {notice && <p className="form-notice" role="status">{notice}</p>}
      {canEdit && <div className="venture-admin-toolbar"><button type="button" onClick={() => { setCreateOpen(v => !v); setEditingId(""); setDraft(emptyDraft); }}>{createOpen ? "Close new venture form" : "+ Add venture"}</button></div>}
      {createOpen && editor(true)}
      <div className="admin-list">{items.map(item => <article className="admin-user-row venture-admin-row" key={item.id}>
        <span>{item.stage.replaceAll("_", " ").toUpperCase()}</span><b>{item.name}</b><small>/{item.slug} · {item.category} · {item.summary}</small>
        {item.website_url && <a href={item.website_url} target="_blank" rel="noopener noreferrer">{item.website_url}</a>}
        {canEdit && <div className="venture-admin-actions"><label>Lifecycle stage <select value={item.stage} disabled={busy === item.id} onChange={e => updateStage(item, e.target.value)}>{stages.map(stage => <option key={stage} value={stage}>{stage.replaceAll("_", " ")}</option>)}</select></label><button type="button" className="secondary" disabled={!!busy} onClick={() => beginEdit(item)}>Edit details</button></div>}
        {editingId === item.id && editor(false)}
      </article>)}</div>
      {!items.length && <p className="profile-note">No venture records were returned by the API yet.</p>}
    </>}
  </main>;
}
