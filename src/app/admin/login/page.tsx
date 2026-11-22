"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdminSession } from "@/components/admin-session";

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, user, logout } = useAdminSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await login(email, password);
      setPassword("");
      router.push("/admin");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="profile-shell">
      <Link href="/admin" className="profile-back">← Admin workspace</Link>
      <div className="profile-kicker">R-ALPHA · ADMIN AUTHENTICATION</div>
      <h1>Administrator sign in.</h1>
      <p className="profile-intro">Sign in to access role-protected CMS APIs. The access token stays in page memory only and is cleared when this page is refreshed.</p>
      {user ? (
        <div className="admin-warning">
          Signed in as {user.display_name} ({user.role ?? "No role"}). <button type="button" onClick={logout}>Sign out</button>
        </div>
      ) : (
        <form className="contact-form" onSubmit={submit}>
          <label>Email address<input type="email" autoComplete="username" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} /></label>
          <label>Password<input type="password" autoComplete="current-password" required minLength={12} maxLength={128} value={password} onChange={event => setPassword(event.target.value)} /></label>
          <button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
      )}
      {message && <p className="form-notice" role="alert">{message}</p>}
      <div className="admin-warning">MFA verification, HttpOnly cookie sessions, server-side page protection and session revocation are not complete. This is a limited development integration, not production-ready authentication.</div>
    </main>
  );
}
