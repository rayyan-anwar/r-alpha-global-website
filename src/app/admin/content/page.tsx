import Link from "next/link";

const modules = ["News articles", "Announcements", "Research updates", "Press releases", "Careers content"];

export default function ContentAdmin() {
  return (
    <main className="profile-shell">
      <Link href="/admin" className="profile-back">← Admin workspace</Link>
      <div className="profile-kicker">ADMIN · EDITORIAL WORKSPACE</div>
      <h1>Content studio.</h1>
      <p className="profile-intro">
        Plan news, announcements and editorial content. Draft storage,
        approval workflows and publishing are planned for the CMS backend.
      </p>
      <div className="admin-list">
        {modules.map((item, i) => (
          <div key={item}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            <b>{item}</b>
            <small>Module planned</small>
          </div>
        ))}
      </div>
    </main>
  );
}
