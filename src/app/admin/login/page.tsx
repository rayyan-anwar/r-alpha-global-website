"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

type LoginResult = { access_token: string; token_type: string; expires_in: number };

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "success" | "error" | "unconfigured">("idle");
  const [message, setMessage] = useState("");
  const [token, setToken] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const base = process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!base) {
      setState("unconfigured");
      setMessage("Admin API is not configured. No login request was sent.");
      return;
    }
    setState("loading");
    setMessage("");
    try {
      const response = await fetch(base.replace(/\/$/, "") + "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) throw new Error("Invalid credentials or sign-in unavailable.");
      const result = (await response.json()) as LoginResult;
      if (!result.access_token) throw new Error("The API returned no access token.");
      // Keep the bearer token in component memory only; do not persist it in browser storage.
      setToken(result.access_token);
      setPassword("");
      setState("success");
      setMessage("API authentication succeeded. This browser session is memory-only; refresh to sign out.");
    } catch (error) {
      setToken("");
      setState("error");
      setMessage(error instanceof Error ? error.message : "Sign-in failed.");
    }
  }

  async function verifyWorkspace() {
    const base = process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!base || !token) return;
    try {
      const response = await fetch(base.replace(/\/$/, "") + "/api/admin/workspace", {
        headers: { Authorization: "Bearer " + token },
      });
      setMessage(response.ok ? "Authenticated admin API access confirmed." : "Login token could not access the admin workspace.");
    } catch {
      setMessage("Admin API could not be reached.");
    }
  }

  return (
    <main className="profile-shell">
      <Link href="/admin" className="profile-back">← Admin workspace</Link>
      <div className="profile-kicker">R-ALPHA · ADMIN AUTHENTICATION</div>
      <h1>Administrator sign in.</h1>
      <p className="profile-intro">Connect to the configured R-Alpha API. Credentials are submitted over the configured API connection; bearer tokens remain in page memory and are not written to browser storage.</p>
      <form className="contact-form" onSubmit={submit}>
        <label>Email address<input type="email" autoComplete="username" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} /></label>
        <label>Password<input type="password" autoComplete="current-password" required minLength={12} maxLength={128} value={password} onChange={event => setPassword(event.target.value)} /></label>
        <button type="submit" disabled={state === "loading" || state === "success"}>{state === "loading" ? "Signing in…" : "Sign in"}</button>
      </form>
      {message && <p className="form-notice" role={state === "error" ? "alert" : "status"}>{message}</p>}
      {state === "success" && <button type="button" onClick={verifyWorkspace}>Verify admin API access</button>}
      <div className="admin-warning">MFA, secure HttpOnly cookie sessions, session revocation and server-protected Admin page routing are not implemented. Do not use this preview for public production administration.</div>
    </main>
  );
}
