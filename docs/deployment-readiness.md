# Deployment readiness

This repository is not production-deployed. Complete and verify every item before exposing it publicly.

## Local backend

1. Copy `backend/.env.example` to `backend/.env`.
2. Replace example secrets with unique random values. Generate `MFA_ENCRYPTION_KEY` with `python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"` and keep the value backed up securely.
3. Keep `backend/.env` out of Git.
4. Start services from the backend directory with Docker Compose.
5. Run Alembic migrations explicitly before using CMS APIs.
6. Verify `/health` for process liveness and `/ready` for database-backed readiness.

## Implemented security foundations

- Argon2 password hashing and short-lived signed bearer tokens.
- TOTP MFA enrollment and verification, encrypted authenticator secrets, hashed one-time recovery codes, and TOTP replay prevention.
- Atomic PostgreSQL login throttling: five attempts per 15-minute window, independently keyed by client IP and normalized account email.
- Database-backed administrator sessions, expiry checks, revocation and audit events.
- Exact-origin CORS configuration, baseline security response headers, Origin allowlist checks for browser mutation requests, request correlation IDs, server timing headers, private admin/auth API no-store headers, and database-backed readiness checks.

## Authentication limitation: release blocker

The current browser admin frontend uses an in-memory bearer token. It does **not** yet use an HttpOnly session cookie with a complete browser CSRF flow. Do not claim cookie-based browser authentication or mark this requirement complete. Before production, implement and test the cookie-session migration, signed CSRF token lifecycle, exact Origin checks, logout/revocation, expiry and cross-site cookie behavior. Keep tokens out of persistent browser storage.

## Container configuration

Docker Compose and the backend environment example document the required MFA encryption key. Losing this key makes existing encrypted TOTP seeds undecryptable, so store it in a managed secret store and include it in the protected recovery procedure.

## Backup and recovery preparation

Local PostgreSQL custom-format backup and guarded restore scripts are available in `backend/scripts/`. Follow [the backup and recovery runbook](./backup-recovery.md). The backup script supports optional S3 upload when AWS CLI credentials and `AWS_S3_URI` are configured. This does not provision bucket security, retention, scheduling or alerting, and no off-site restore drill has been verified.

## Deployment smoke testing

Use the [production smoke-test checklist](./production-smoke-test.md) in staging and again after deployment. Record the commit, environment, results and unresolved findings; a passing CI run alone is not deployment sign-off.

## Production gates

- Set `APP_ENV=production`, unique JWT and valid Fernet MFA encryption secrets, and exact HTTPS frontend origins. Production startup rejects unsafe development settings.
- Put the API behind a TLS-terminating reverse proxy; do not expose the database port. Configure trusted proxy handling before relying on client IP limits.
- Complete and verify the HttpOnly cookie-session and CSRF migration before production browser-admin use. Test Secure and SameSite cookie settings against the actual frontend/API site relationship.
- Decide whether PostgreSQL throttling is sufficient for the deployment topology or replace it with a shared Redis limiter for multi-region/multi-database deployments.
- Configure scheduled managed backups, private/versioned off-site storage, retention, alerting and isolated restore drills.
- Add security monitoring, alerting, log retention and incident response.
- Complete dependency and container vulnerability scans, end-to-end tests, privacy/legal review and independent security review.
- Do not create a public admin account with a shared or committed password.

## Current limitations

The Admin UI is an active development CMS, not a production-certified service. Media uploads are not enabled. Browser admin authentication still uses an in-memory bearer token; cookie-session and CSRF migration remains outstanding. Production monitoring, tested off-site backup restoration, trusted-proxy configuration, HTTPS deployment verification and independent security review also remain outstanding. Docker health checks and passing CI do not replace deployment verification.
