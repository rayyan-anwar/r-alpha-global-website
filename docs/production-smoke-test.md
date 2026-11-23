# Production smoke-test checklist

Run this checklist only against the intended deployment after the deployment owner has confirmed the target environment. Use a staging environment first. Never paste credentials, bearer tokens, MFA seeds or recovery codes into tickets or shell history.

Set the public API base URL for the current shell:

```bash
export API_BASE_URL="https://api.example.com"
```

Replace the example host with the verified deployment hostname.

## 1. Availability and transport

```bash
curl --fail --silent --show-error "$API_BASE_URL/health"
curl --fail --silent --show-error "$API_BASE_URL/ready"
```

Expected: `/health` returns HTTP 200 for process liveness; `/ready` returns HTTP 200 only when the API can query PostgreSQL. Confirm TLS certificate validity and redirect behavior at the public hostname.

## 2. Security headers and CORS

```bash
curl -sS -D - -o /dev/null "$API_BASE_URL/health"
curl -sS -D - -o /dev/null -H "Origin: https://untrusted.example" -X POST "$API_BASE_URL/health"
```

Expected: security response headers are present; a mutation request with an untrusted Origin returns HTTP 403. Verify the deployed CORS allowlist contains only the intended HTTPS frontend origins and does not use wildcard origins.

## 3. Administrator authentication

Using a designated staging administrator:
- Verify a correct password and MFA code can sign in.
- Verify incorrect password and incorrect MFA code are rejected.
- Verify rate limiting blocks repeated attempts and returns a retry response.
- Verify disabled users and users without an assigned role cannot access admin APIs.
- Verify the login response sets an HttpOnly `ralpha_admin_session` cookie with the configured Secure, SameSite and path attributes; no session token is exposed in the response body.
- Verify `/api/auth/csrf` issues an HttpOnly CSRF cookie and returns the signed token for the frontend to hold in memory.
- Verify cookie-authenticated POST/PUT/PATCH/DELETE requests fail without a valid `X-CSRF-Token` and allowed Origin, and pass with the matching signed token.
- Verify session listing, logout, expiry and revocation behave as expected.
- Verify no access token, password, MFA seed or recovery code is written to browser local storage, logs or analytics.

The current browser frontend is designed to use HttpOnly cookie sessions with signed CSRF protection. Bearer-token authentication is also accepted for API clients. Verify the browser cookie flow end-to-end in staging before production sign-off.

## 4. CMS and public website

- Read and update a staging draft page.
- Verify role permissions for editors, product admins and super admins.
- Verify draft, preview, publish, revision history and rollback flows.
- Verify public pages reflect only published content.
- Verify contact form validation, honeypot behavior and notification delivery.
- Confirm media upload remains disabled until storage, file-type/size validation, malware scanning and access controls are implemented.

## 5. Backup and restore drill

Follow [the backup and recovery runbook](./backup-recovery.md). Create a fresh backup, copy it to protected off-site storage, and restore it into an isolated staging database. Validate migration state, record counts, admin access, MFA decryption and CMS content before signing off.

## 6. Sign-off evidence

Record deployment version/commit, date, operator, test environment, each pass/fail result, unresolved findings, backup identifier and restore-drill evidence. Do not mark the system production-ready while any critical security or recovery gate is unresolved.
