# Deployment runbook

This runbook records the deployed R-Alpha website stack and the remaining owner-controlled release steps.

## Current verified state

- Frontend: Vercel production at https://r-alpha-global-website.vercel.app.
- Latest frontend production commit: `87c7a7b596d7971fc94c65f65d5d0938b7999af7`, deployment READY.
- Backend: Render service `r-alpha-api` at https://r-alpha-api.onrender.com; latest recorded deploy is live.
- Database: Neon project `r-alpha-website`, production branch `production`; application tables and Alembic version table exist.
- Vercel same-origin API proxy is configured to the Render API.
- Render required production environment-variable names are present. Secret values are not copied into this document.
- No production administrator account exists yet.
- SMTP sender/recipient and credentials are not configured.
- Media uploads must remain disabled until durable private storage and scanning are ready.

## Frontend-to-backend connection

The browser communicates with the website's same-origin `/api/*` path. Vercel rewrites that path to the server-only `API_PROXY_TARGET`:

- `API_PROXY_TARGET=https://r-alpha-api.onrender.com`
- `NEXT_PUBLIC_API_PROXY_ENABLED=true`
- `NEXT_PUBLIC_SITE_URL=https://r-alpha-global-website.vercel.app`

Keep `NEXT_PUBLIC_API_BASE_URL` unset when using this proxy. Never expose `API_PROXY_TARGET` as a `NEXT_PUBLIC_*` variable. Backend `ALLOWED_ORIGINS` must include exactly the production website origin.

## Backend environment variables

The Render service has the required variable names configured. Verify their values in the protected Render dashboard without copying secrets into Git or chat.

| Variable | Required setting |
|---|---|
| `APP_ENV` | `production` |
| `DATABASE_URL` | Neon PostgreSQL URL using the psycopg SQLAlchemy driver |
| `JWT_SECRET_KEY` | Unique random secret, at least 32 characters |
| `MFA_ENCRYPTION_KEY` | Unique Fernet key, securely backed up |
| `ALLOWED_ORIGINS` | JSON list containing exactly the production Vercel origin |
| `SESSION_COOKIE_SECURE` | `true` |
| `SESSION_COOKIE_SAMESITE` | `lax`, verify with real proxy topology |
| `SMTP_HOST` and related SMTP variables | Optional; currently not configured |

## API and database verification

1. Verify `/health` for process liveness and `/ready` for database-backed readiness.
2. Set the Render API health-check path to `/ready`.
3. Confirm the Neon production branch is reachable and Alembic migrations are current.
4. Verify the Vercel `/api/*` proxy reaches the API and preserves required cookie/Origin behavior.
5. Run the production smoke-test checklist and record results.

## Administrator bootstrap

No admin account exists in the production database. Run `backend/scripts/bootstrap_admin.py` exactly once using a unique email and password supplied through Render's protected shell/environment. Never place credentials in GitHub Actions logs, source code, screenshots or chat. After first sign-in, enroll MFA, store recovery codes securely and test logout, expiry and session revocation.

## Contact form

The API stores inquiries in PostgreSQL before attempting optional SMTP notification. SMTP credentials are not configured, so email notification is unavailable. Verify a controlled public form submission and the authorized admin inbox after bootstrap. The public form must not show success when the API has not accepted the inquiry.

## Launch blockers

- First administrator bootstrap and MFA enrollment.
- Live health/readiness and Render health-check configuration.
- Exact Origin/CORS, cookie, CSRF, login/logout and role tests through the same-origin proxy.
- Controlled contact form and inbox acceptance test.
- Private object storage and malware scanning before media uploads.
- Backups, retention, off-site copy, alerting and isolated restore drill.
- Uptime/error/security monitoring, trusted-proxy configuration and incident response.
- Manual browser/device, accessibility, performance, privacy/legal and independent security reviews.

No paid service, domain purchase or infrastructure upgrade is authorized without the owner's explicit approval.
