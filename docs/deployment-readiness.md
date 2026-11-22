# Deployment readiness

This repository is not production-deployed. Complete and verify every item before exposing it publicly.

## Local backend

1. Copy `backend/.env.example` to `backend/.env`.
2. Replace example secrets with unique random values. Generate `MFA_ENCRYPTION_KEY` with `python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"` and keep the value backed up securely. The API container now requires this variable at startup.
3. Keep `backend/.env` out of Git.
4. Start services from the backend directory with Docker Compose.
5. Run Alembic migrations explicitly before using CMS APIs.
6. Verify `/health` for process liveness and `/ready` for database-backed readiness. Docker Compose now uses `/ready` for the API container health check.

## Implemented security foundations

- Argon2 password hashing and signed, short-lived bearer tokens.
- TOTP MFA enrollment and verification, encrypted authenticator secrets, hashed one-time recovery codes, and TOTP replay prevention.
- Atomic PostgreSQL login throttling: five attempts per 15-minute window, independently keyed by client IP and normalized account email.
- Database-backed administrator sessions, expiry checks, revocation and audit events.
- Exact-origin CORS configuration, baseline security response headers, Origin allowlist checks for browser mutation requests when an Origin header is present, and a database-backed `/ready` endpoint for container readiness.

## Container configuration

Docker Compose passes `MFA_ENCRYPTION_KEY` into the API and fails fast if it is missing. The backend environment example documents key generation. Losing this key makes existing encrypted TOTP seeds undecryptable, so store it in a managed secret store and include it in the protected recovery procedure.

## Backup and recovery preparation

Local PostgreSQL custom-format backup and guarded restore scripts are available in `backend/scripts/`. Follow [the backup and recovery runbook](./backup-recovery.md). These scripts are not a substitute for encrypted off-site backups, scheduled monitoring or a successful isolated restore drill.

## Deployment smoke testing

Use the [production smoke-test checklist](./production-smoke-test.md) in staging and again after deployment. Record the commit, environment, results and unresolved findings; a passing CI run alone is not deployment sign-off.

## Production gates

- Set `APP_ENV=production`, unique JWT and valid Fernet MFA encryption secrets, and exact HTTPS frontend origins. Production startup rejects the development MFA key and malformed Fernet keys.
- Put the API behind a TLS-terminating reverse proxy; do not expose the database port. Configure trusted proxy handling before relying on client IP limits.
- Implement HttpOnly cookie sessions and cookie-bound CSRF tokens (or a documented equivalent); current browser authentication still uses an in-memory bearer token. Origin allowlist checks are defense-in-depth, not a complete cookie-session CSRF design.
- Decide whether PostgreSQL throttling is sufficient for the deployment topology or replace it with a shared Redis limiter for multi-region/multi-database deployments.
- Configure managed backups and test restoration.
- Add security monitoring, alerting, log retention and incident response.
- Complete dependency and container vulnerability scans, end-to-end tests, privacy/legal review and independent security review.
- Do not create a public admin account with a shared or committed password.

## Current limitations

The Admin UI is an active development CMS, not a production-certified service. Media uploads are not enabled. HttpOnly cookie sessions, CSRF protection, production monitoring, tested backup restoration, trusted-proxy configuration and independent security review remain outstanding. Docker health checks and passing CI do not replace deployment verification.
