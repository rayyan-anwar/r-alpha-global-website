import Link from "next/link";

const controls = [
  "Authentication and secure password hashing",
  "Multi-factor authentication",
  "Server-side role enforcement",
  "Rate limiting and bot protection",
  "Audit logging and session revocation",
  "Backups and recovery drills",
  "Security headers and CSRF protection",
  "Upload validation and malware scanning",
];

export default function SecurityAdmin() {
  return (
    <main className="profile-shell">
      <Link href="/admin" className="profile-back">← Admin workspace</Link>
      <div className="profile-kicker">ADMIN · SECURITY CENTRE</div>
      <h1>Security controls.</h1>
      <p className="profile-intro">
        Security requirements tracked for production readiness. These controls
        must be implemented and tested before the CMS is exposed to administrators.
      </p>
      <div className="admin-list">
        {controls.map((item, i) => (
          <div key={item}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            <b>{item}</b>
            <small>Implementation pending</small>
          </div>
        ))}
      </div>
    </main>
  );
}
