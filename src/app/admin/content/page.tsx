"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAdminSession } from "@/components/admin-session";

type Entry = { id: string; slug: string; title: string; summary: string; body: string; content_type: string; source_url: string | null; status: string; published_at: string | null; scheduled_at: string | null };
type Revision = { id: string; action: string; actor_user_id: string | null; created_at: string };
const types = ["news", "pulse_story", "community_game", "technology_news", "announcement", "research_update", "press_release", "careers"];

export default function ContentAdmin() {
  const { token, user, request } = useAdminSession();
  const [items, setItems] = useState<Entry[]>([]);
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [type, setType] = useState("news");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [history, setHistory] = useState<Record<string, Revision[]>>({});
  const [historyLoading, setHistoryLoading] = useState("");
  const [scheduleInputs, setScheduleInputs] = useState<Record<string, string>>({});
  const load = useCallback(async () => setItems(await request<Entry[]>("/api/admin/content")), [request]);
  useEffect(() => { if (token) load().catch(e => setError(e instanceof Error ? e.message : "Could not load editorial entries.")); }, [token, load]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy("create"); setError("");
    try {
      await request("/api/admin/content", { method: "POST", body: JSON.stringify({ slug, title, summary, body, content_type: type, source_url: sourceUrl || null }) });
      setSlug(""); setTitle(""); setSummary(""); setBody(""); setSourceUrl(""); setType("news"); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not create entry."); }
    finally { setBusy(""); }
  }

  async function save(entry: Entry) {
    setBusy(entry.id); setError("");
    try {
      await request("/api/admin/content/" + entry.id, { method: "PATCH", body: JSON.stringify({ title: entry.title, summary: entry.summary, body: entry.body, content_type: entry.content_type, source_url: entry.source_url }) });
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save entry."); }
    finally { setBusy(""); }
  }

  async function setStatus(entry: Entry, action: "publish" | "archive") {
    setBusy(entry.id); setError("");
    try { await request("/api/admin/content/" + entry.id + "/" + action, { method: "POST" }); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not update entry status."); }
    finally { setBusy(""); }
  }

  async function schedule(entry: Entry) {
    const localValue = scheduleInputs[entry.id];
    if (!localValue) { setError("Choose a future publication date and time."); return; }
    setBusy(entry.id); setError("");
    try {
      const scheduled_at = new Date(localValue).toISOString();
      await request("/api/admin/content/" + entry.id + "/schedule", { method: "POST", body: JSON.stringify({ scheduled_at }) });
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not schedule publication."); }
    finally { setBusy(""); }
  }

  async function loadHistory(entry: Entry) {
    setHistoryLoading(entry.id); setError("");
    try {
      const rows = await request<Revision[]>("/api/admin/content/" + entry.id + "/revisions");
      setHistory(old => ({ ...old, [entry.id]: rows }));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load revision history."); }
    finally { setHistoryLoading(""); }
  }

  async function restore(entry: Entry, revision: Revision) {
    if (!window.confirm("Restore this revision? Current content will be saved as a new revision first.")) return;
    setBusy(entry.id); setError("");
    try {
      await request("/api/admin/content/" + entry.id + "/revisions/" + revision.id + "/restore", { method: "POST" });
      await load(); await loadHistory(entry);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not restore revision."); }
    finally { setBusy(""); }
  }

  const canEdit = ["super_admin", "website_admin", "content_editor"].includes(user?.role ?? "");
  const canPublish = ["super_admin", "website_admin"].includes(user?.role ?? "");
  return <main className="profile-shell">
    <Link href="/admin" className="profile-back">← Admin workspace</Link>
    <div className="profile-kicker">ADMIN · EDITORIAL WORKSPACE</div>
    <h1>Content studio.</h1>
    <p className="profile-intro">Manage website stories and the R-Alpha Pulse newsroom. Use “Pulse story” for editorial picks that appear in the dedicated Pulse feed. Drafts stay private until published by an authorized administrator.</p>
    {!token ? <div className="admin-warning">Sign in to manage editorial content. <Link href="/admin/login">Open admin sign in</Link></div> : <>
      {error && <p className="form-notice" role="alert">{error}</p>}
      {canEdit && <form className="contact-form" onSubmit={create}>
        <h2>Create an editorial draft</h2>
        <label>Title<input required minLength={2} maxLength={240} value={title} onChange={e => setTitle(e.target.value)}/></label>
        <label>URL slug<input required minLength={2} maxLength={180} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="project-update" value={slug} onChange={e => setSlug(e.target.value)}/></label>
        <label>Content type<select value={type} onChange={e => setType(e.target.value)}>{types.map(x => <option key={x} value={x}>{x.replaceAll("_", " ")}</option>)}</select></label>
        <label>Summary<textarea rows={2} maxLength={1000} value={summary} onChange={e => setSummary(e.target.value)}/></label>
        <label>Article body<textarea rows={7} maxLength={30000} value={body} onChange={e => setBody(e.target.value)}/></label>
        <label>Original source URL<input type="url" placeholder="https://source.example/article" value={sourceUrl} onChange={e => setSourceUrl(e.target.value)}/></label>
        <button type="submit" disabled={busy === "create"}>{busy === "create" ? "Creating…" : "Save draft"}</button>
      </form>}
      <div className="admin-list">{items.map(entry => <article className="admin-user-row" key={entry.id}>
        <span>{entry.status.toUpperCase()} · {entry.content_type.replaceAll("_", " ").toUpperCase()}{entry.scheduled_at ? " · " + new Date(entry.scheduled_at).toLocaleString() : ""}</span>
        <label>Title<input value={entry.title} disabled={!canEdit || busy === entry.id} onChange={e => setItems(old => old.map(x => x.id === entry.id ? { ...x, title: e.target.value } : x))}/></label>
        <label>Summary<textarea rows={2} value={entry.summary} disabled={!canEdit || busy === entry.id} onChange={e => setItems(old => old.map(x => x.id === entry.id ? { ...x, summary: e.target.value } : x))}/></label>
        <label>Body<textarea rows={5} value={entry.body} disabled={!canEdit || busy === entry.id} onChange={e => setItems(old => old.map(x => x.id === entry.id ? { ...x, body: e.target.value } : x))}/></label>
        <label>Original source URL<input type="url" value={entry.source_url ?? ""} disabled={!canEdit || busy === entry.id} onChange={e => setItems(old => old.map(x => x.id === entry.id ? { ...x, source_url: e.target.value || null } : x))}/></label>
        {canEdit && <div className="admin-user-actions"><button type="button" disabled={busy !== ""} onClick={() => save(entry)}>{busy === entry.id ? "Saving…" : "Save changes"}</button>{canPublish && entry.status !== "published" && <button type="button" disabled={busy !== ""} onClick={() => setStatus(entry, "publish")}>Publish now</button>}{canPublish && entry.status !== "published" && <><label>Schedule publication<input aria-label={"Schedule publication for " + entry.title} type="datetime-local" value={scheduleInputs[entry.id] ?? ""} onChange={e => setScheduleInputs(old => ({ ...old, [entry.id]: e.target.value }))}/></label><button type="button" disabled={busy !== "" || !scheduleInputs[entry.id]} onClick={() => schedule(entry)}>Schedule</button></>}{canPublish && entry.status !== "archived" && <button type="button" disabled={busy !== ""} onClick={() => setStatus(entry, "archive")}>Archive</button>}{entry.status === "published" && <Link href={"/news/" + entry.slug}>View public article</Link>}<button type="button" disabled={busy !== "" || historyLoading === entry.id} onClick={() => loadHistory(entry)}>{historyLoading === entry.id ? "Loading history…" : "Revision history"}</button></div>}
        {history[entry.id] && <section aria-label="Revision history" className="admin-revision-history">
          <h3>Revision history ({history[entry.id].length})</h3>
          {!history[entry.id].length && <p>No saved revisions yet.</p>}
          {history[entry.id].map(revision => <div className="admin-user-actions" key={revision.id}>
            <span>{revision.action.replaceAll("_", " ")} · {new Date(revision.created_at).toLocaleString()}</span>
            {canPublish && <button type="button" disabled={busy !== ""} onClick={() => restore(entry, revision)}>Restore this version</button>}
          </div>)}
        </section>}
      </article>)}</div>
      {!items.length && <p>No editorial entries yet.</p>}
    </>}
  </main>;
}
