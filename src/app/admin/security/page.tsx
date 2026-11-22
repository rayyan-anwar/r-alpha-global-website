import Link from "next/link";

const controls = [
  ["Password hashing and login authentication", "Baseline implemented"],
  ["Server-side role enforcement", "Implemented in protected APIs"],
  ["Administrative audit logging", "Implemented for recorded actions"],
  ["Contact form honeypot", "Basic spam trap implemented"],
  ["Multi-factor authentication", "Pending"],
  ["Login throttling and distributed rate limiting", "Pending"],
  ["Database-backed session expiry and revocation", "Session checks and logout revocation implemented"],
  ["CSRF strategy and monitoring", "Pending"],
  ["Backups and recovery drills", "Pending"],
  ["Upload validation and malware scanning", "Pending"],
];

export default function SecurityAdmin() {
  return (
    <main className="profile-shell">
      <Link href="/admin" className="profile-back">← Admin workspace</Link>
      <div className="profile-kicker">ADMIN · SECURITY CENTRE</div>
      <h1>Security controls.</h1>
      <p className="profile-intro">
        Current implementation status for the development environment. Baseline API controls are not a production security certification.
      </p>
      <div className="admin-list">
        {controls.map(([item, status], i) => (
          <div key={item}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            <b>{item}</b>
            <small>{status}</small>
          </div>
        ))}
      </div>
      <div className="admin-warning">
        Production access remains blocked until MFA, secure HttpOnly browser sessions, login rate limiting, monitoring, tested backups and independent security review are complete. Access tokens are currently held in browser memory and are not an HttpOnly-cookie session.
      </div>
    </main>
  );
}
