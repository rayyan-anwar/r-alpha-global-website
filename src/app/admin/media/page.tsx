import Link from "next/link";
import { ArrowUpRight, FileImage, ShieldCheck, HardDrive, Tags, Search, UploadCloud } from "lucide-react";

const plannedCapabilities = [
  { icon: FileImage, title: "Asset catalogue", description: "Images, videos and documents with previews, file type, dimensions and size." },
  { icon: Tags, title: "Metadata & accessibility", description: "Alt text, captions, descriptive titles, tags and reusable asset notes." },
  { icon: Search, title: "Find & reuse", description: "Search, filter, and identify where a media asset is referenced across pages." },
  { icon: ShieldCheck, title: "Safe upload pipeline", description: "File allow-list, size limits, MIME and signature checks, generated names and access controls." },
  { icon: HardDrive, title: "Storage", description: "Local storage for development and private object storage for production, with cleanup policies." },
];

export default function MediaAdmin() {
  return (
    <main className="profile-shell admin-shell">
      <Link href="/admin" className="profile-back">← Admin workspace</Link>
      <div className="profile-kicker">ADMIN · ASSET MANAGEMENT</div>
      <h1>Media library.</h1>
      <p className="profile-intro">A planned asset workspace for approved brand files, page imagery, documents and media metadata.</p>
      <div className="admin-warning" role="status">
        Uploads are not enabled yet. This page is a capability preview; no file is stored, uploaded or published here.
      </div>
      <section aria-labelledby="media-status-heading">
        <h2 id="media-status-heading">Media module readiness</h2>
        <div className="admin-grid">
          <article className="admin-card"><UploadCloud size={22}/><span>Not enabled</span><h2>Upload</h2><p>Upload UI will be enabled only after secure storage and validation are connected.</p></article>
          <article className="admin-card"><HardDrive size={22}/><span>Not configured</span><h2>Storage</h2><p>Local development storage and private cloud storage are not wired into this module.</p></article>
          <article className="admin-card"><ShieldCheck size={22}/><span>Planned</span><h2>Security</h2><p>Permission checks, file inspection, safe names, limits and audit events are prerequisites.</p></article>
        </div>
      </section>
      <section aria-labelledby="media-capabilities-heading">
        <h2 id="media-capabilities-heading">Planned capabilities</h2>
        <div className="admin-grid">
          {plannedCapabilities.map(({ icon: Icon, title, description }) => (
            <article className="admin-card" key={title}>
              <Icon size={22} aria-hidden="true"/>
              <h2>{title}</h2>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>
      <div className="profile-note">Publishing media will require an authorized admin role, validated file content, safe storage and a recorded audit event.</div>
    </main>
  );
}
