import Link from "next/link";

const roles = ["Super Admin", "Website Admin", "Product Admin", "Content Editor", "HR Admin", "Media Admin", "Analyst"];

export default function UsersAdmin() {
  return (
    <main className="profile-shell">
      <Link href="/admin" className="profile-back">← Admin workspace</Link>
      <div className="profile-kicker">ADMIN · ACCESS GOVERNANCE</div>
      <h1>Users &amp; roles.</h1>
      <p className="profile-intro">
        Role definitions are seeded in the database migration. User creation,
        sign-in, MFA, sessions and permission enforcement are not active yet.
      </p>
      <div className="admin-list">
        {roles.map((role, i) => (
          <div key={role}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            <b>{role}</b>
            <small>Role definition · Not yet enforced</small>
          </div>
        ))}
      </div>
      <div className="admin-warning">
        No login form or user provisioning is enabled. This route is informational only.
      </div>
    </main>
  );
}
