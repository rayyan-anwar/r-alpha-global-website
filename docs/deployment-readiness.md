# Deployment readiness

This repository is not production-deployed. Complete and verify every item before exposing it publicly.

## Local backend

1. Copy `backend/.env.example` to `backend/.env`.
2. Replace example secrets with unique random values; configure a Fernet-compatible `MFA_ENCRYPTION_KEY`.
3. Keep `backend/.env` out of Git.
4. Start services from the backend directory with Docker Compose.
5. Run Alembic migrations explicitly before using CMS APIs.
6. Verify API health and database connectivity.

## Implemented security foundations

- Argon2 password hashing and signed, short-lived bearer tokens.
- TOTP MFA enrollment and verification, encrypted authenticator secrets, hashed one-time recovery codes, and TOTP replay prevention.
- Atomic PostgreSQL login throttling: five attempts per 15-minute window, independently keyed by client IP and normalized account email.
- Database-backed administrator sessions, expiry checks, revocation and audit events.
- Exact-origin CORS configuration and baseline security response headers.

## Production gates

- Set `APP_ENV=production`, unique JWT and MFA encryption secrets, and exact HTTPS frontend origins.
- Put the API behind a TLS-terminating reverse proxy; do not expose the database port. Configure trusted proxy handling before relying on client IP limits.
- Implement HttpOnly cookie sessions and a CSRF strategy; current browser authentication still uses an in-memory bearer token.
- Decide whether PostgreSQL throttling is sufficient for the deployment topology or replace it with a shared Redis limiter for multi-region/multi-database deployments.
- Configure managed backups and test restoration.
- Add security monitoring, alerting, log retention and incident response.
- Complete dependency and container vulnerability scans, end-to-end tests, privacy/legal review and independent security review.
- Do not create a public admin account with a shared or committed password.

## Current limitations

The Admin UI is an active development CMS, not a production-certified service. Media uploads are not enabled. HttpOnly cookie sessions, CSRF protection, production monitoring, tested backup restoration, trusted-proxy configuration and independent security review remain outstanding. Docker health checks and passing CI do not replace deployment verification.
