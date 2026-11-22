"use client";

import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { ArrowLeft, FileImage, FileText, RefreshCw, Search, Trash2, UploadCloud } from "lucide-react";
import { useAdminSession } from "@/components/admin-session";

type MediaAsset = {
  id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  alt_text: string;
  caption: string;
  created_at: string;
  preview_url: string;
};

type MediaResponse = { items: MediaAsset[]; total: number };

function formatBytes(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export default function MediaAdmin() {
  const { user, token, request } = useAdminSession();
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const canUpload = ["super_admin", "website_admin", "media_admin"].includes(user?.role ?? "");

  const load = useCallback(async () => {
    if (!token) return;
    setBusy(true);
    setError("");
    try {
      const result = await request<MediaResponse>("/api/admin/media?limit=100");
      setItems(result.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load media library.");
    } finally {
      setBusy(false);
    }
  }, [request, token]);

  useEffect(() => { void load(); }, [load, refreshKey]);

  const visibleItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return normalized ? items.filter(item => item.filename.toLowerCase().includes(normalized) || item.alt_text.toLowerCase().includes(normalized)) : items;
  }, [items, query]);

  async function upload() {
    if (!file) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("alt_text", altText);
      form.append("caption", caption);
      const base = process.env.NEXT_PUBLIC_API_BASE_URL;
      if (!base) throw new Error("Admin API is not configured.");
      const response = await fetch(base.replace(/\/$/, "") + "/api/admin/media", {
        method: "POST",
        body: form,
        credentials: "include",
        cache: "no-store",
        headers: {},
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null) as { detail?: string } | null;
        throw new Error(body?.detail ?? "Upload failed (" + response.status + ").");
      }
      setFile(null); setAltText(""); setCaption("");
      setNotice("Asset uploaded successfully.");
      setRefreshKey(value => value + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(asset: MediaAsset) {
    if (!window.confirm("Move " + asset.filename + " to the media trash?")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await request<void>("/api/admin/media/" + asset.id, { method: "DELETE" });
      setItems(current => current.filter(item => item.id !== asset.id));
      setNotice("Asset moved to trash.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete asset.");
    } finally { setBusy(false); }
  }

  async function updateAlt(asset: MediaAsset, value: string) {
    try {
      const updated = await request<MediaAsset>("/api/admin/media/" + asset.id, {
        method: "PATCH", body: JSON.stringify({ alt_text: value }),
      });
      setItems(current => current.map(item => item.id === asset.id ? updated : item));
      setNotice("Alt text saved.");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save alt text."); }
  }

  if (!token) return <main className="profile-shell admin-shell"><Link href="/admin" className="profile-back"><ArrowLeft size={16}/> Admin workspace</Link><div className="profile-kicker">ADMIN · ASSET MANAGEMENT</div><h1>Media library.</h1><p className="profile-intro">Sign in with an authorized Media Admin, Website Admin or Super Admin account to manage approved assets.</p><div className="admin-warning" role="status">Secure administrator session required. If you have just signed in, wait a moment and refresh.</div></main>;

  return (
    <main className="profile-shell admin-shell">
      <Link href="/admin" className="profile-back"><ArrowLeft size={16}/> Admin workspace</Link>
      <div className="profile-kicker">ADMIN · ASSET MANAGEMENT</div>
      <h1>Media library.</h1>
      <p className="profile-intro">Upload and manage approved brand images and documents. Files are private and require an authorized admin session to preview.</p>
      <div className="admin-warning" role="status">Development storage only. Maximum 10 MB. Accepted formats: JPEG, PNG, WebP and PDF. SVG and HTML are not accepted.</div>
      {error && <p role="alert" className="admin-warning">{error}</p>}
      {notice && <p role="status" className="profile-note">{notice}</p>}
      <section className="admin-card" aria-labelledby="upload-heading">
        <h2 id="upload-heading"><UploadCloud size={20}/> Upload an asset</h2>
        {!canUpload ? <p>Your role can view assets but cannot upload, edit or delete them.</p> : <>
          <label htmlFor="media-file">Choose file</label>
          <input id="media-file" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf" onChange={(event: ChangeEvent<HTMLInputElement>) => setFile(event.target.files?.[0] ?? null)}/>
          <label htmlFor="media-alt">Alternative text</label>
          <input id="media-alt" value={altText} maxLength={500} onChange={event => setAltText(event.target.value)} placeholder="Describe the image for accessibility"/>
          <label htmlFor="media-caption">Caption</label>
          <input id="media-caption" value={caption} maxLength={1000} onChange={event => setCaption(event.target.value)} placeholder="Optional caption"/>
          <button type="button" className="admin-button" disabled={!file || busy} onClick={() => void upload()}>{busy ? "Working…" : "Upload asset"}</button>
        </>}
      </section>
      <section aria-labelledby="library-heading">
        <div className="admin-toolbar">
          <h2 id="library-heading">Stored assets ({items.length})</h2>
          <button type="button" className="admin-button" onClick={() => setRefreshKey(value => value + 1)} disabled={busy}><RefreshCw size={16}/> Refresh</button>
        </div>
        <div className="admin-toolbar">
          <label className="admin-search"><Search size={16}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search filenames and alt text"/></label>
        </div>
        {busy && <p aria-live="polite">Loading media…</p>}
        {!busy && visibleItems.length === 0 && <p className="profile-note">No media assets found.</p>}
        <div className="admin-grid">
          {visibleItems.map(asset => {
            const base = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "";
            const src = base + asset.preview_url;
            return <article className="admin-card" key={asset.id}>
              {asset.mime_type.startsWith("image/") ? <img src={src} alt={asset.alt_text} style={{width:"100%",height:180,objectFit:"cover",borderRadius:12}}/> : <FileText size={36}/>}
              <h3>{asset.filename}</h3>
              <p>{asset.mime_type} · {formatBytes(asset.size_bytes)}</p>
              <label htmlFor={"alt-" + asset.id}>Alt text</label>
              <input id={"alt-" + asset.id} defaultValue={asset.alt_text} maxLength={500} onBlur={event => { if (event.target.value !== asset.alt_text) void updateAlt(asset, event.target.value); }}/>
              <a href={src} target="_blank" rel="noreferrer">Open protected file</a>
              {canUpload && <button type="button" className="admin-button" disabled={busy} onClick={() => void remove(asset)}><Trash2 size={15}/> Move to trash</button>}
            </article>;
          })}
        </div>
      </section>
      <div className="profile-note"><FileImage size={17}/> Private local storage is active for development. Production object storage, malware scanning and retention policies remain release gates.</div>
    </main>
  );
}
