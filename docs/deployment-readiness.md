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

- Argon2 password hashing and short-lived signed admin session tokens.
- Browser admin authentication uses an HttpOnly `ralpha_admin_session` cookie; the frontend uses `credentials: include` and does not persist the session token in local storage.
- A signed CSRF token is issued in an HttpOnly `ralpha_csrf` cookie and returned to the frontend for an in-memory request header. Unsafe cookie-authenticated requests require a matching valid token and an allow-listed Origin.
- TOTP MFA enrollment and verification, encrypted authenticator secrets, hashed one-time recovery codes, and TOTP replay prevention.
- Atomic PostgreSQL login throttling: five attempts per 15-minute window, independently keyed by client IP and normalized account email.
- Database-backed administrator sessions, expiry checks, revocation and audit events.
- Exact-origin CORS configuration, baseline security response headers, request correlation IDs, server timing headers, private admin/auth API no-store headers, and database-backed readiness checks.

## Authentication and CSRF verification still required

The cookie-session and CSRF mechanisms are implemented in the application code, but deployment-level verification remains outstanding. Test login cookie attributes, CSRF token issuance/rotation, rejection of missing or invalid CSRF headers, exact Origin behavior, logout cookie deletion, session expiry/revocation, and the real frontend/API SameSite relationship in staging. Confirm all browser mutation routes are covered and that no sensitive token is exposed in response bodies or logs.

## Container configuration

Docker Compose and the backend environment example document the required MFA encryption key. Losing this key makes existing encrypted TOTP seeds undecryptable, so store it in a managed secret store and include it in the protected recovery procedure.

## Backup and recovery preparation

Local PostgreSQL custom-format backup and guarded restore scripts are available in `backend/scripts/`. Follow [the backup and recovery runbook](./backup-recovery.md). The backup script supports optional S3 upload when AWS CLI credentials and `AWS_S3_URI` are configured. This does not provision bucket security, retention, scheduling or alerting, and no off-site restore drill has been verified.

## Deployment smoke testing

Use the [production smoke-test checklist](./production-smoke-test.md) in staging and again after deployment. Record the commit, environment, results and unresolved findings; a passing CI run alone is not deployment sign-off.

## Production gates

- Set `APP_ENV=production`, unique JWT and valid Fernet MFA encryption secrets, and exact HTTPS frontend origins. Production startup rejects unsafe development settings.
- Put the API behind a TLS-terminating reverse proxy; do not expose the database port. Configure trusted proxy handling before relying on client IP limits.
- Verify `SESSION_COOKIE_SECURE=true` and the appropriate SameSite value against the real frontend/API site relationship.
- Decide whether PostgreSQL throttling is sufficient for the deployment topology or replace it with a shared Redis limiter for multi-region/multi-database deployments.
- Configure scheduled managed backups, private/versioned off-site storage, retention, alerting and isolated restore drills.
- Add security monitoring, alerting, log retention and incident response.
- Complete dependency and container vulnerability scans, end-to-end tests, privacy/legal review and independent security review.
- For Media Library production use, configure private object storage, malware scanning/quarantine, lifecycle cleanup, access logging and restore coverage; do not expose the development local-storage directory.
- Do not create a public admin account with a shared or committed password.

## Current limitations

The Admin UI is an active development CMS, not a production-certified service. The Media Library upload flow is implemented for development with private local filesystem storage, role checks, a 10 MB limit, file-signature validation, metadata updates, protected delivery and soft deletion. This local adapter is not a production object-storage solution. Before production, add a private S3-compatible storage adapter, malware scanning/quarantine, lifecycle cleanup and storage monitoring. Production monitoring, tested off-site backup restoration, trusted-proxy configuration, staging verification of cookie/CSRF behavior and independent security review remain outstanding. Docker health checks and passing CI do not replace deployment verification.
