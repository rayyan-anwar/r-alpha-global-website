"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAdminSession } from "@/components/admin-session";

type PageRecord = { id: string; slug: string; title: string; description: string; status: string };
const canEdit = (role?: string | null) => ["super_admin", "website_admin", "content_editor"].includes(role ?? "");
const canPublish = (role?: string | null) => ["super_admin", "website_admin"].includes(role ?? "");

export default function PagesAdmin() {
  const { token, user, request } = useAdminSession();
  const [pages, setPages] = useState<PageRecord[]>([]);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const load = useCallback(async () => setPages(await request<PageRecord[]>("/api/admin/pages")), [request]);
  useEffect(() => { if (token) load().catch(e => setError(e instanceof Error ? e.message : "Could not load pages.")); }, [token, load]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy("create"); setError("");
    try {
      await request("/api/admin/pages", { method: "POST", body: JSON.stringify({ title, slug, description }) });
      setTitle(""); setSlug(""); setDescription(""); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Page creation failed."); }
    finally { setBusy(""); }
  }

  async function setStatus(id: string, action: "publish" | "archive") {
    setBusy(id); setError("");
    try { await request("/api/admin/pages/" + id + "/" + action, { method: "POST" }); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Page status update failed."); }
    finally { setBusy(""); }
  }

  return <main className="profile-shell">
    <Link href="/admin" className="profile-back">← Admin workspace</Link>
    <div className="profile-kicker">ADMIN · CONTENT STRUCTURE</div>
    <h1>Pages &amp; sections.</h1>
    <p className="profile-intro">Connected page records, draft creation and publishing controls. All changes are recorded by the CMS API.</p>
    {!token ? <div className="admin-warning">Sign in to manage pages. <Link href="/admin/login">Open admin sign in</Link></div> : <>
      {error && <p className="form-notice" role="alert">{error}</p>}
      {canEdit(user?.role) && <form className="contact-form" onSubmit={create}>
        <h2>Create a draft page</h2>
        <label>Page title<input required minLength={2} maxLength={240} value={title} onChange={e => setTitle(e.target.value)} /></label>
        <label>URL slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" minLength={2} maxLength={180} placeholder="example-page" value={slug} onChange={e => setSlug(e.target.value)} /></label>
        <label>Description<textarea maxLength={5000} rows={3} value={description} onChange={e => setDescription(e.target.value)} /></label>
        <button type="submit" disabled={busy === "create"}>{busy === "create" ? "Creating…" : "Create draft"}</button>
      </form>}
      <div className="admin-list">{pages.map(item => <article className="admin-user-row" key={item.id}>
        <span>{item.status.toUpperCase()}</span><b>{item.title}</b><small>/{item.slug} · {item.description}</small>
        <div className="admin-user-actions">
          <Link href={"/admin/builder?page=" + encodeURIComponent(item.id)}>Edit sections</Link>
          {canPublish(user?.role) && item.status !== "published" && <button type="button" disabled={busy === item.id} onClick={() => setStatus(item.id, "publish")}>Publish</button>}
          {canPublish(user?.role) && item.status !== "archived" && <button type="button" disabled={busy === item.id} onClick={() => setStatus(item.id, "archive")}>Archive</button>}
        </div>
      </article>)}</div>
      {!pages.length && <p>No CMS pages yet. Create a draft to start building.</p>}
    </>}
  </main>;
}
