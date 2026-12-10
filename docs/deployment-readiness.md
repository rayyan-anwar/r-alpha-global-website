# Deployment readiness

## Current deployment snapshot (10 December 2026)

The public frontend is deployed on Vercel, the FastAPI API is deployed on Render, and the Neon production branch contains the application schema and Alembic migration record.

- Frontend: https://r-alpha-global-website.vercel.app
- API: https://r-alpha-api.onrender.com
- Database: Neon project `r-alpha-website`, branch `production`
- Vercel same-origin proxy: enabled and configured to target the Render API.
- Render API environment-variable names for the production settings and secrets are present; values have not been exposed in this document.
- No administrator user exists yet. First-admin bootstrap is a required release step.
- SMTP notification credentials are not configured.
- This is a live deployment, not a completed production security or operational sign-off.

## Local backend

1. Copy `backend/.env.example` to `backend/.env`.
2. Replace example secrets with unique random values. Generate `MFA_ENCRYPTION_KEY` with `python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"` and keep the value backed up securely.
3. Keep `backend/.env` out of Git.
4. Start services from the backend directory with Docker Compose.
5. Run Alembic migrations explicitly before using CMS APIs.
6. Verify `/health` for process liveness and `/ready` for database-backed readiness.

## Implemented security foundations

- Argon2 password hashing and short-lived signed admin session tokens.
- Browser admin authentication uses an HttpOnly `ralpha_admin_session` cookie; the frontend uses `credentials: include` and does not persist the session token in local storage.
- A signed CSRF token is issued in an HttpOnly `ralpha_csrf` cookie and returned to the frontend for an in-memory request header. Unsafe cookie-authenticated requests require a matching valid token and an allow-listed Origin.
- TOTP MFA enrollment and verification, encrypted authenticator secrets, hashed one-time recovery codes, and TOTP replay prevention.
- Atomic PostgreSQL login throttling: five attempts per 15-minute window, independently keyed by client IP and normalized account email.
- Database-backed administrator sessions, expiry checks, revocation and audit events.
- Exact-origin CORS configuration, baseline security response headers, request correlation IDs, server timing headers, private admin/auth API no-store headers, and database-backed readiness checks.

## Required live verification

The mechanisms below are implemented in source but must be verified against the actual Vercel/Render/Neon deployment:

- API `/health` and database-backed `/ready` return expected status.
- Configure Render's health-check path to `/ready`.
- Confirm exact backend `ALLOWED_ORIGINS` value matches `https://r-alpha-global-website.vercel.app`.
- Verify login cookie Secure, HttpOnly, SameSite and Path attributes.
- Verify CSRF token issuance/rotation and rejection of missing or invalid CSRF headers.
- Verify exact Origin behavior, logout cookie deletion, session expiry/revocation and MFA recovery.
- Verify all browser mutation routes are covered and no sensitive token is exposed in response bodies or logs.
- Verify contact submission through the same-origin Vercel proxy and inbox access after admin bootstrap.

## Administrator bootstrap

No production administrator account currently exists. After verifying database readiness, run the existing `backend/scripts/bootstrap_admin.py` once using a unique email and password supplied through the Render protected shell/environment. Do not place credentials in GitHub Actions logs, source files, screenshots or chat. Sign in, enroll MFA immediately, store recovery codes securely, and verify session revocation.

## Contact and email notifications

The contact endpoint commits an inquiry to PostgreSQL first. If SMTP is configured, it then sends a notification. SMTP credentials are currently absent, so inquiries may be stored but email notification is unavailable. Verify a controlled form submission and admin inbox visibility before claiming the end-to-end workflow is accepted.

## Container configuration and operations

- Put the API behind a TLS-terminating reverse proxy; do not expose the database port.
- Configure trusted proxy handling only for known proxy hops.
- Decide whether PostgreSQL throttling is sufficient for the deployment topology or replace it with a shared Redis limiter for multi-instance/multi-region deployments.
- Configure scheduled managed backups, retention, private off-site storage, alerting and isolated restore drills.
- Add security monitoring, alerting, log retention and incident response.
- Complete dependency and container vulnerability scans, privacy/legal review and independent security review.

## Media library

The current media adapter uses private local filesystem storage for development. Do not expose it as production object storage or enable public production uploads on ephemeral host storage. Before production use, add a private S3-compatible storage adapter, malware scanning/quarantine, lifecycle cleanup, access logging and storage monitoring.

## Release rule

A passing CI run and READY Vercel deployment prove that the tested commit built and deployed. They do not prove admin bootstrap, live API acceptance, backup recovery, security, privacy, accessibility or production readiness. Record the exact commit, environment, operator, test evidence, unresolved findings and rollback plan before sign-off.
