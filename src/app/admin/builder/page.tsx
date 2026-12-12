"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAdminSession } from "@/components/admin-session";

type Section = { id: string; section_type: string; heading: string; body: string; position: number; is_visible: boolean };
type Revision = { id: string; action: string; actor_user_id: string | null; created_at: string };
const sectionTypes = ["hero", "rich_text", "feature_grid", "venture_grid", "metrics", "image", "call_to_action", "faq", "editorial"];

export default function BuilderAdmin() {
  const { token, user, request } = useAdminSession();
  const [pageId, setPageId] = useState("");
  const [pageTitle, setPageTitle] = useState("");
  const [sections, setSections] = useState<Section[]>([]);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [sectionType, setSectionType] = useState("rich_text");
  const [heading, setHeading] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");\n  const [previewOpen, setPreviewOpen] = useState(false);
  const canEdit = ["super_admin", "website_admin", "content_editor"].includes(user?.role ?? "");

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("page") ?? "";
    setPageId(id);
  }, []);

  const load = useCallback(async () => {
    if (!pageId) return;
    const [page, list, history] = await Promise.all([
      request<{ title: string }>("/api/admin/pages/" + pageId),
      request<Section[]>("/api/admin/pages/" + pageId + "/sections"),
      request<Revision[]>("/api/admin/pages/" + pageId + "/revisions?limit=50"),
    ]);
    setPageTitle(page.title);
    setSections(list);
    setRevisions(history);
  }, [request, pageId]);

  useEffect(() => {
    if (token && pageId) load().catch(e => setError(e instanceof Error ? e.message : "Could not load page sections."));
  }, [token, pageId, load]);

  async function addSection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy("add"); setError("");
    try {
      await request("/api/admin/pages/" + pageId + "/sections", {
        method: "POST",
        body: JSON.stringify({ section_type: sectionType, heading, body, position: sections.length, is_visible: true }),
      });
      setHeading(""); setBody(""); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not add section."); }
    finally { setBusy(""); }
  }

  async function saveSection(section: Section) {
    setBusy(section.id); setError("");
    try {
      await request("/api/admin/pages/" + pageId + "/sections/" + section.id, {
        method: "PATCH",
        body: JSON.stringify({ heading: section.heading, body: section.body, is_visible: section.is_visible }),
      });
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save section."); }
    finally { setBusy(""); }
  }

  async function deleteSection(id: string) {
    if (!window.confirm("Delete this section? A page revision will be saved first.")) return;
    setBusy(id); setError("");
    try { await request("/api/admin/pages/" + pageId + "/sections/" + id, { method: "DELETE" }); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not delete section."); }
    finally { setBusy(""); }
  }

  async function restoreRevision(revision: Revision) {
    if (!window.confirm("Restore this page revision? The current page will first be saved as a new revision.")) return;
    setBusy("restore"); setError("");
    try {
      await request("/api/admin/pages/" + pageId + "/revisions/" + revision.id + "/restore", { method: "POST" });
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not restore revision."); }
    finally { setBusy(""); }
  }

  async function moveSection(index: number, direction: -1 | 1) {
    const next = [...sections];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setBusy("reorder"); setError("");
    try {
      await request("/api/admin/pages/" + pageId + "/sections/reorder", {
        method: "PUT",
        body: JSON.stringify({ section_ids: next.map(x => x.id) }),
      });
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not reorder sections."); }
    finally { setBusy(""); }
  }

  function patchSection(id: string, changes: Partial<Section>) {
    setSections(current => current.map(section => section.id === id ? { ...section, ...changes } : section));
  }

  return <main className="profile-shell">
    <Link href="/admin/pages" className="profile-back">← Pages &amp; sections</Link>
    <div className="profile-kicker">ADMIN · VISUAL PAGE BUILDER</div>
    <h1>Page builder.</h1>
    {!token ? <div className="admin-warning">Sign in to edit page sections. <Link href="/admin/login">Open admin sign in</Link></div> : !pageId ? <div className="admin-warning">Choose a page from <Link href="/admin/pages">Pages &amp; sections</Link>, then select “Edit sections”.</div> : <>
      <p className="profile-intro">Editing: {pageTitle || "Loading page…"}. Section changes create revision snapshots and audit events.</p>
      {error && <p className="form-notice" role="alert">{error}</p>}
      <div className="admin-user-actions">
        <button type="button" aria-expanded={previewOpen} aria-controls="draft-content-preview" onClick={() => setPreviewOpen(value => !value)}>
          {previewOpen ? "Hide content preview" : "Preview page content"}
        </button>
      </div>
      {previewOpen && <section id="draft-content-preview" className="admin-card" aria-label="Draft page content preview">
        <span className="profile-kicker">PRIVATE DRAFT PREVIEW · CONTENT AND ORDER</span>
        <h2>{pageTitle}</h2>
        {sections.filter(section => section.is_visible).map(section => <article className="admin-user-row" key={section.id}>
          <small>{section.section_type.replaceAll("_", " ").toUpperCase()}</small>
          {section.heading && <h3>{section.heading}</h3>}
          <p style={{ whiteSpace: "pre-wrap" }}>{section.body}</p>
        </article>)}
        {!sections.some(section => section.is_visible) && <p>No visible sections to preview.</p>}
        <p className="profile-note">This is a private content preview. It does not reproduce the public page template or publish changes.</p>
      </section>}
      {canEdit && <form className="contact-form" onSubmit={addSection}>
        <h2>Add a section</h2>
        <label>Section template <select value={sectionType} onChange={e => setSectionType(e.target.value)}>{sectionTypes.map(type => <option key={type} value={type}>{type.replaceAll("_", " ")}</option>)}</select></label>
        <label>Heading<input maxLength={240} value={heading} onChange={e => setHeading(e.target.value)} placeholder="Section heading"/></label>
        <label>Content<textarea rows={5} maxLength={12000} value={body} onChange={e => setBody(e.target.value)} placeholder="Section content"/></label>
        <button type="submit" disabled={busy === "add"}>{busy === "add" ? "Adding…" : "Add section"}</button>
      </form>}
      <div className="admin-list">{sections.map((section, index) => <article className="admin-user-row" key={section.id}>
        <span>SECTION {String(index + 1).padStart(2, "0")} · {section.section_type}</span>
        <label>Heading<input value={section.heading} maxLength={240} disabled={!canEdit || busy === section.id} onChange={e => patchSection(section.id, { heading: e.target.value })}/></label>
        <label>Content<textarea rows={4} maxLength={12000} value={section.body} disabled={!canEdit || busy === section.id} onChange={e => patchSection(section.id, { body: e.target.value })}/></label>
        <label className="admin-inline-check"><input type="checkbox" checked={section.is_visible} disabled={!canEdit || busy === section.id} onChange={e => patchSection(section.id, { is_visible: e.target.checked })}/> Visible on published page</label>
        {canEdit && <div className="admin-user-actions">
          <button type="button" disabled={busy !== "" || index === 0} onClick={() => moveSection(index, -1)}>Move up</button>
          <button type="button" disabled={busy !== "" || index === sections.length - 1} onClick={() => moveSection(index, 1)}>Move down</button>
          <button type="button" disabled={busy !== ""} onClick={() => saveSection(section)}>{busy === section.id ? "Saving…" : "Save section"}</button>
          <button type="button" disabled={busy !== ""} onClick={() => deleteSection(section.id)}>Delete</button>
        </div>}
      </article>)}</div>
      {!sections.length && <p>No sections yet. Add the first section above.</p>}
      <section className="admin-revision-history">
        <h2>Revision history</h2>
        <p>Previous page snapshots are retained by the CMS before section changes and publishing operations.</p>
        <div className="admin-list">{revisions.map(revision => <article className="admin-user-row" key={revision.id}>
          <span>{revision.action.replaceAll("_", " ").toUpperCase()}</span>
          <b>{new Date(revision.created_at).toLocaleString()}</b>
          <small>Revision {revision.id} · Actor {revision.actor_user_id ?? "system"}</small>
          {["super_admin", "website_admin"].includes(user?.role ?? "") && <button type="button" disabled={busy !== ""} onClick={() => restoreRevision(revision)}>Restore this revision</button>}
        </article>)}</div>
        {!revisions.length && <p>No revisions have been captured yet.</p>}
      </section>
    </>}
  </main>;
}
