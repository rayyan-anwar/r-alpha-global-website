import Link from "next/link";

const sections = [
  ["Hero", "Headline, description, primary action"],
  ["Feature grid", "Reusable cards and feature details"],
  ["Ecosystem showcase", "Venture directory and profiles"],
  ["Metrics", "Approved figures and milestones"],
  ["Editorial", "News and announcements"],
  ["Image / media", "Approved media assets and captions"],
  ["Call to action", "Contact and collaboration prompts"],
];

export default function BuilderAdmin() {
  return (
    <main className="profile-shell">
      <Link href="/admin" className="profile-back">← Admin workspace</Link>
      <div className="profile-kicker">ADMIN · VISUAL PAGE BUILDER</div>
      <h1>Page builder.</h1>
      <p className="profile-intro">
        Planned section library for composing pages from approved components.
        Drag-and-drop editing, preview, revisions and publishing will be
        implemented after persistence and permission controls.
      </p>
      <div className="admin-grid">
        {sections.map(([name, desc], i) => (
          <article className="admin-card" key={name}>
            <span>SECTION 0{i + 1}</span>
            <h2>{name}</h2>
            <p>{desc}</p>
            <b>Template planned</b>
          </article>
        ))}
      </div>
      <div className="admin-warning">
        No live page editing or publishing is enabled in this preview.
      </div>
    </main>
  );
}
