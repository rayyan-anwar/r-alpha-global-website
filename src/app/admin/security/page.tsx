import Link from "next/link";

const controls = [
  ["Password hashing and login authentication", "Implemented with Argon2 verification"],
  ["Server-side role enforcement", "Implemented in protected APIs"],
  ["Administrative audit logging", "Implemented for recorded actions"],
  ["Contact form honeypot", "Basic spam trap implemented"],
  ["Multi-factor authentication", "TOTP API, encrypted secrets, one-time recovery codes and login verification implemented; enrollment UI pending"],
  ["Login throttling and distributed rate limiting", "Pending"],
  ["Database-backed session expiry and revocation", "Implemented"],
  ["CSRF strategy and monitoring", "Pending"],
  ["Backups and recovery drills", "Pending"],
  ["Upload validation and malware scanning", "Pending; media upload is not enabled"],
];

export default function SecurityAdmin() {
  return (
    <main className="profile-shell">
      <Link href="/admin" className="profile-back">← Admin workspace</Link>
      <div className="profile-kicker">ADMIN · SECURITY CENTRE</div>
      <h1>Security controls.</h1>
      <p className="profile-intro">Current implementation status for the development environment. Baseline API controls are not a production security certification.</p>
      <div className="admin-list">
        {controls.map(([item, status], i) => (
          <div key={item}><span>{String(i + 1).padStart(2, "0")}</span><b>{item}</b><small>{status}</small></div>
        ))}
      </div>
      <div className="admin-warning">
        MFA endpoints require a unique Fernet-compatible MFA_ENCRYPTION_KEY in production. The development key is public and must never be used for deployment. HttpOnly cookie sessions, login rate limiting, CSRF protection, monitoring, tested backups, MFA enrollment UI and independent security review remain outstanding. Current access tokens are held in browser memory.
      </div>
    </main>
  );
}
