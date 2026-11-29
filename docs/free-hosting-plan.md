# Zero-budget hosting plan

## Decision

The first public preview will use a provider-issued subdomain (for example, a `*.workers.dev` address) and HTTPS supplied by the hosting provider. No paid custom domain or hosting subscription is required for the initial preview.

This is a deployment plan, not a statement that the application is already hosted or that a provider account has been created.

## Current architecture constraints

- Frontend: Next.js App Router. Confirm the exact Next.js runtime and adapter compatibility before selecting a host.
- Backend: FastAPI application packaged in `backend/Dockerfile`.
- Database: PostgreSQL with Alembic migrations; a persistent managed PostgreSQL service is required.
- CMS/media: the current media adapter uses private local filesystem storage. Do not enable public production uploads on ephemeral/free application storage.
- Admin authentication, cookies, CSRF and CORS require end-to-end testing across the final frontend/API hostnames.

## Candidate deployment shape

1. Frontend: a free provider subdomain with HTTPS, after a clean production build and runtime compatibility check.
2. API: a separate Python container host only if its current free plan supports the required runtime and has acceptable availability. A sleeping/free instance is suitable for a preview only, not a reliability promise.
3. Database: a free PostgreSQL tier only after checking current connection, storage, backup and inactivity limits. Never assume a free tier includes production-grade backups.
4. Media: keep uploads disabled in the public preview until private persistent object storage and malware scanning are configured.
5. Secrets: configure unique production secrets only in the provider's secret manager. Never commit secrets or use the sample values in `.env.example`.

## Required checks before choosing providers

- Confirm current free-tier eligibility and commercial-use terms.
- Confirm Next.js adapter/runtime support for this repository's Next.js version and features.
- Confirm the API host supports Python 3.12 containers and outbound database connections.
- Confirm PostgreSQL persistence, connection limits, inactivity/suspension rules and backup/export options.
- Confirm the actual frontend/API origin relationship supports secure cookies, SameSite and exact CORS allow-lists.
- The frontend now supports a same-origin API reverse proxy: set server-side `API_PROXY_TARGET` to the backend HTTPS origin and public `NEXT_PUBLIC_API_PROXY_ENABLED=true` in the Vercel build environment. Browser calls then use `/api/*` on the frontend origin, so HttpOnly session cookies remain first-party. Keep `NEXT_PUBLIC_API_BASE_URL` unset when using this proxy. Backend `ALLOWED_ORIGINS` must contain the exact frontend origin. Do not expose `API_PROXY_TARGET` as a `NEXT_PUBLIC_*` variable.
- Confirm provider subdomain naming availability; the example name is not reserved.

## Preview launch gates

- Set `NEXT_PUBLIC_SITE_URL` to the actual assigned HTTPS subdomain.
- Set Vercel `API_PROXY_TARGET` to the backend HTTPS origin and `NEXT_PUBLIC_API_PROXY_ENABLED=true`; leave `NEXT_PUBLIC_API_BASE_URL` unset when using the proxy.
- Set backend `APP_ENV=production`, unique `JWT_SECRET_KEY`, valid unique `MFA_ENCRYPTION_KEY`, exact `ALLOWED_ORIGINS`, `SESSION_COOKIE_SECURE=true` and a tested SameSite policy.
- Run Alembic migrations and verify `/health` and `/ready`.
- Bootstrap the first administrator using a one-time secret supplied through the host environment; enable MFA immediately.
- Test login, logout, session expiry, MFA, CSRF rejection, admin role restrictions, contact form and published news through the same-origin `/api/*` proxy.
- Optional SMTP notification settings: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`, `CONTACT_NOTIFICATION_EMAIL`, and `SMTP_STARTTLS`. Without these, contact inquiries are still stored in the admin inbox but no email notification is sent.
- Keep media upload disabled until persistent private storage and scanning are implemented.
- Record the deployed commit, test results and rollback procedure.

## Important limitations

A free preview can have cold starts, quotas, sleeping services, limited backups and no uptime guarantee. It is not equivalent to production-grade hosting. Re-check provider terms and limits immediately before deployment because free plans change. Do not enter payment details or upgrade to a paid plan without the owner's explicit approval.
