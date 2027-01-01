"use client";

import Link from "next/link";
import { ArrowUpRight, FileText, Images, Layers3, LogIn, Package, ShieldCheck, Users, PanelsTopLeft, LogOut } from "lucide-react";
import { useAdminSession } from "@/components/admin-session";
import { EmptyState } from "@/components/async-ui";

const modules = [
  { title: "Contact inbox", description: "Review and triage incoming website inquiries.", icon: FileText, href: "/admin/contact-inquiries", roles: ["super_admin", "website_admin"] },
  { title: "Pages & sections", description: "Create pages and manage reusable content sections.", icon: PanelsTopLeft, href: "/admin/pages", roles: ["super_admin", "website_admin", "content_editor"] },
  { title: "Visual page builder", description: "Compose pages from approved section templates.", icon: Layers3, href: "/admin/pages", roles: ["super_admin", "website_admin", "content_editor"] },
  { title: "Ecosystem manager", description: "Review venture records and update lifecycle stages.", icon: Package, href: "/admin/ventures", roles: ["super_admin", "website_admin", "product_admin"] },
  { title: "Content & newsroom", description: "Draft, review, schedule and publish editorial updates.", icon: FileText, href: "/admin/content", roles: ["super_admin", "website_admin", "content_editor"] },
  { title: "Media library", description: "Review media assets. Production uploads remain disabled until secure storage is configured.", icon: Images, href: "/admin/media", roles: ["super_admin", "website_admin", "media_admin"] },
  { title: "Users & roles", description: "Manage administrator access and role assignments.", icon: Users, href: "/admin/users", roles: ["super_admin"] },
  { title: "Audit logs", description: "Review recorded administrative activity.", icon: ShieldCheck, href: "/admin/audit-logs", roles: ["super_admin", "website_admin", "analyst"] },
  { title: "Security centre", description: "Manage your session, MFA and account security.", icon: ShieldCheck, href: "/admin/security" },
];

export default function AdminHome() {
  const { token, user, logout } = useAdminSession();
  const visibleModules = modules.filter((module) => !module.roles || module.roles.includes(user?.role ?? ""));
  return (
    <main className="profile-shell admin-shell">
      <div className="profile-kicker">R-ALPHA · CONTROL CENTRE</div>
      <h1>Admin workspace.</h1>
      <p className="profile-intro">A private workspace for company pages, ventures, editorial publishing and website operations.</p>
      {!token ? (
        <>
          <div className="admin-warning">Administrator access is protected. Sign in with the account provisioned by the backend operator. No default username or password is created by this website.</div>
          <div className="admin-entry-actions"><Link href="/admin/login" className="admin-login-link"><LogIn size={17}/> Administrator sign in</Link></div>
        </>
      ) : (
        <>
          <section className="admin-session-summary" aria-label="Current administrator session">
            <div><span>ACTIVE SESSION</span><strong>{user?.display_name ?? "Administrator"}</strong><small>{user?.email} · {user?.role?.replaceAll("_", " ") ?? "Role pending"}</small></div>
            <div className="admin-session-security"><span>{user?.mfa_enabled ? "MFA ENABLED" : "MFA NOT ENABLED"}</span><Link href="/admin/security">Account security <ArrowUpRight size={13}/></Link></div>
            <button type="button" onClick={() => void logout()}><LogOut size={15}/> Sign out</button>
          </section>
          {!visibleModules.length && <EmptyState title="No modules assigned" description="This administrator account does not currently have access to any workspace modules. Contact the super administrator to review your role." />}
          <div className="admin-grid">
            {visibleModules.map(({ title, description, icon: Icon, href }) => (
              <Link href={href} className="admin-card" key={title}>
                <Icon size={22}/><h2>{title}</h2><p>{description}</p><b>Open module <ArrowUpRight size={14}/></b>
              </Link>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
