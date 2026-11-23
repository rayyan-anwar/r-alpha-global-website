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
- Prefer a same-site frontend/API hostname arrangement (for example, sibling subdomains under one registrable domain) or a same-origin API reverse proxy. Provider-issued subdomains on unrelated registrable domains can make the browser session cookie cross-site; `SameSite=Lax` will not support that flow, while `SameSite=None` may still be blocked by browser third-party-cookie policies. Do not select separate free providers until this is proven in real browsers.
- Confirm provider subdomain naming availability; the example name is not reserved.

## Preview launch gates

- Set `NEXT_PUBLIC_SITE_URL` to the actual assigned HTTPS subdomain.
- Set `NEXT_PUBLIC_API_BASE_URL` to the actual API HTTPS URL.
- Set backend `APP_ENV=production`, unique `JWT_SECRET_KEY`, valid unique `MFA_ENCRYPTION_KEY`, exact `ALLOWED_ORIGINS`, `SESSION_COOKIE_SECURE=true` and a tested SameSite policy.
- Run Alembic migrations and verify `/health` and `/ready`.
- Bootstrap the first administrator using a one-time secret supplied through the host environment; enable MFA immediately.
- Test login, logout, session expiry, MFA, CSRF rejection, admin role restrictions, contact form and published news.
- Keep media upload disabled until persistent private storage and scanning are implemented.
- Record the deployed commit, test results and rollback procedure.

## Important limitations

A free preview can have cold starts, quotas, sleeping services, limited backups and no uptime guarantee. It is not equivalent to production-grade hosting. Re-check provider terms and limits immediately before deployment because free plans change. Do not enter payment details or upgrade to a paid plan without the owner's explicit approval.
