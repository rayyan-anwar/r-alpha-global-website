# Deployment readiness

## Current deployment snapshot — 13 December 2026

The public Next.js frontend is live on Vercel. The FastAPI API is live on Render and Neon PostgreSQL is provisioned, but the backend deployment and production schema are behind the current source.

- Frontend: https://r-alpha-global-website.vercel.app
- Latest production frontend commit: `dff04fa1cc434fdb96d97f734e319b8cc757a882`
- Vercel deployment: `dpl_EkmEneBp526uSArX7NjRDrRZm869` (`READY`)
- API: https://r-alpha-api.onrender.com
- Render service: `srv-dca42tjrjlhs738o9lv0`; latest observed live backend commit `973fbbd`; auto-deploy disabled; health-check path blank.
- Neon production branch: `br-round-silence-bizw74f0`; migration head `0010_content_scheduling`.
- Current source migration head: `0012_seed_cace_venture`. Migrations 0011 and 0012 are merged but await an approved Render deployment.
- Vercel same-origin proxy is enabled and targets the Render API through server-only `API_PROXY_TARGET`.

This is a live deployment, not a completed production security or operational sign-off.

## Local backend

1. Copy `backend/.env.example` to `backend/.env`.
2. Replace example secrets with unique random values. Generate `MFA_ENCRYPTION_KEY` with `python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"` and keep it backed up securely.
3. Keep `backend/.env` out of Git.
4. Start services from the backend directory with Docker Compose.
5. Run Alembic migrations explicitly before using CMS APIs.
6. Verify `/health` for process liveness and `/ready` for database-backed readiness.

## Implemented security foundations

- Argon2 password hashing and short-lived signed admin session tokens.
- Browser admin authentication uses an HttpOnly `ralpha_admin_session` cookie; the frontend uses `credentials: include` and does not persist the session token in local storage.
- A signed CSRF token is issued in an HttpOnly `ralpha_csrf` cookie and returned to the frontend for an in-memory request header. Unsafe cookie-authenticated requests require a matching valid token and an allow-listed Origin.
- TOTP MFA enrollment and verification, encrypted authenticator secrets, hashed one-time recovery codes and TOTP replay prevention.
- Atomic PostgreSQL login throttling: five attempts per 15-minute window, keyed by client IP and normalized account email.
- Database-backed administrator sessions, expiry checks, revocation and audit events.
- Exact-origin CORS configuration, baseline security response headers, request correlation IDs, server timing headers, private admin/auth API no-store headers and database-backed readiness checks.
- Production media uploads fail closed while secure storage and malware scanning are unavailable.

## Required live verification

The mechanisms below are implemented in source but must be verified against the actual Vercel/Render/Neon deployment:

- Deploy the current backend source deliberately; the Docker start command runs Alembic migrations before FastAPI. Confirm migration head `0012_seed_cace_venture`, the CACE row and the editorial `source_url` column.
- Verify API `/health` and database-backed `/ready`; configure Render health-check path to `/ready`.
- Confirm exact backend `ALLOWED_ORIGINS` value matches `https://r-alpha-global-website.vercel.app`.
- Verify login cookie Secure, HttpOnly, SameSite and Path attributes.
- Verify CSRF token issuance/rotation and rejection of missing or invalid CSRF headers.
- Verify exact Origin behavior, logout cookie deletion, session expiry/revocation and MFA recovery.
- Verify all browser mutation routes are covered and no sensitive token is exposed in response bodies or logs.
- Verify contact submission through the same-origin Vercel proxy and inbox access after admin bootstrap.

## Administrator bootstrap

No production administrator account exists. After the backend deployment and database readiness are verified, run `backend/scripts/bootstrap_admin.py` once using a unique email and password supplied through the Render protected shell/environment. Do not place credentials in GitHub Actions logs, source files, screenshots or chat. Sign in, enroll MFA immediately, store recovery codes securely, and verify session revocation.

## Contact and email notifications

The contact endpoint commits an inquiry to PostgreSQL first. If SMTP is configured, it then sends a notification. SMTP credentials are currently absent, so email notification is unavailable. The production database currently contains one contact inquiry. Verify a controlled form submission and admin inbox visibility before claiming end-to-end acceptance. Review rate limiting/abuse protection for public contact submissions.

## Container configuration and operations

- Put the API behind a TLS-terminating reverse proxy; do not expose the database port.
- Configure trusted proxy handling only for known proxy hops.
- Review PostgreSQL login throttling against the actual proxy topology; use a shared limiter if multi-instance or multi-region deployment requires it.
- Configure scheduled managed backups, retention, private off-site storage, alerting and isolated restore drills. A scheduled workflow alone is not proof of a successful backup.
- Configure security monitoring, alerting, log retention and incident response.
- Complete dependency and container vulnerability scans, privacy/legal review and independent security review.
- Health-monitor issue #20 remains open; do not close it until a successful live monitor run is evidenced.

## Media library

The current media adapter uses private local filesystem storage for development. Do not expose it as production object storage or enable public production uploads on ephemeral host storage. Before production use, add a private S3-compatible storage adapter, malware scanning/quarantine, lifecycle cleanup, access logging and storage monitoring.

## Release rule

A passing CI run and READY Vercel deployment prove that the tested frontend commit built and deployed. They do not prove admin bootstrap, live API acceptance, backup recovery, security, privacy, accessibility or production readiness. Record the exact commit, environment, operator, test evidence, unresolved findings and rollback plan before sign-off.
