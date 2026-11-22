"use client";

import Link from "next/link";
import { useState } from "react";
import { useAdminSession } from "@/components/admin-session";

const controls = [
  ["Password hashing and login authentication", "Implemented with Argon2 verification"],
  ["Server-side role enforcement", "Implemented in protected APIs"],
  ["Administrative audit logging", "Implemented for recorded actions"],
  ["Contact form honeypot", "Basic spam trap implemented"],
  ["Multi-factor authentication", "TOTP API, encrypted secrets, one-time recovery codes and login verification"],
  ["Login throttling", "Implemented with atomic PostgreSQL counter, five attempts per 15-minute window per IP/account pair"],
  ["Database-backed session expiry and revocation", "Implemented; browser admin uses HttpOnly session cookies"],
  ["Session cookies and CSRF", "HttpOnly session cookie, signed double-submit CSRF token and trusted Origin validation implemented; monitoring pending"],
  ["Backups and recovery drills", "Local verified PostgreSQL backup and guarded restore scripts added, with optional S3 AES-256 server-side encrypted upload; scheduling and restore drills pending"],
  ["Upload validation and malware scanning", "Pending; media upload is not enabled"],
  ["Service health and database readiness", "Separate liveness and database-backed readiness endpoints; production alerting remains pending"],
  ["Request correlation and private API cache controls", "X-Request-ID, Server-Timing and no-store headers on authentication and admin APIs"],
];

export default function SecurityAdmin() {
  const { user, request } = useAdminSession();
  const [secret, setSecret] = useState("");
  const [uri, setUri] = useState("");
  const [code, setCode] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function beginSetup() {
    setBusy(true); setNotice("");
    try {
      const result = await request<{secret:string;otpauth_uri:string}>("/api/auth/mfa/setup", {method:"POST"});
      setSecret(result.secret); setUri(result.otpauth_uri); setNotice("Add this account to an authenticator app, then enter its current six-digit code.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not start MFA setup."); }
    finally { setBusy(false); }
  }
  async function enable() {
    setBusy(true); setNotice("");
    try {
      const result = await request<{enabled:boolean;recovery_codes:string[]}>("/api/auth/mfa/enable", {method:"POST",body:JSON.stringify({code})});
      setRecoveryCodes(result.recovery_codes); setSecret(""); setUri(""); setCode(""); setNotice("MFA enabled. Save the recovery codes below now.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "MFA verification failed."); }
    finally { setBusy(false); }
  }

  return (
    <main className="profile-shell">
      <Link href="/admin" className="profile-back">← Admin workspace</Link>
      <div className="profile-kicker">ADMIN · SECURITY CENTRE</div>
      <h1>Security controls.</h1>
      <p className="profile-intro">Current implementation status for the development environment. Baseline API controls are not a production security certification.</p>
      {user && <section className="admin-warning">
        <h2>Authenticator-based MFA</h2>
        {user.mfa_enabled ? <p>MFA is enabled for this account. Use your authenticator code or a one-time recovery code when signing in.</p> : <>
          <p>Protect this administrator account with a time-based authenticator app.</p>
          <button type="button" disabled={busy} onClick={beginSetup}>{busy ? "Please wait…" : "Start MFA setup"}</button>
          {secret && <div className="contact-form">
            <label>Manual setup key<input readOnly value={secret}/></label>
            <p>Authenticator setup URI</p><code>{uri}</code>
            <label>Six-digit authenticator code<input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value)}/></label>
            <button type="button" disabled={busy || code.length !== 6} onClick={enable}>Verify and enable MFA</button>
          </div>}
        </>}
        {recoveryCodes.length > 0 && <div><h3>One-time recovery codes</h3><p>Store these offline. Each code can be used once.</p><ul>{recoveryCodes.map(item=><li key={item}><code>{item}</code></li>)}</ul></div>}
        {notice && <p role="status">{notice}</p>}
      </section>}
      {!user && <div className="admin-warning">Sign in to configure MFA for your administrator account.</div>}
      <div className="admin-list">{controls.map(([item,status],i)=><div key={item}><span>{String(i+1).padStart(2,"0")}</span><b>{item}</b><small>{status}</small></div>)}</div>
      <div className="admin-warning">Production deployment still requires HTTPS-only secure cookie configuration, a unique Fernet-compatible MFA_ENCRYPTION_KEY, monitoring, tested off-site backups and independent security review. The development encryption key is public and must never be used in production.</div>
    </main>
  );
}
