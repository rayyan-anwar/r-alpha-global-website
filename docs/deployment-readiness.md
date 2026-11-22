# Deployment readiness

This repository is not production-deployed. Complete and verify every item before exposing it publicly.

## Local backend

1. Copy `backend/.env.example` to `backend/.env`.
2. Replace both example secrets with unique random values.
3. Keep `backend/.env` out of Git.
4. Start services from the backend directory with Docker Compose.
5. Run Alembic migrations explicitly before using CMS APIs.
6. Verify API health and database connectivity.

## Production gates

- Set `APP_ENV=production`, a unique JWT secret (at least 32 characters), and exact HTTPS frontend origins.
- Put the API behind a TLS-terminating reverse proxy; do not expose the database port.
- Configure managed backups and test restoration.
- Add login throttling, MFA, session revocation, CSRF strategy, and security monitoring.
- Complete dependency and container vulnerability scans.
- Run frontend build, backend tests, migration tests, and end-to-end tests.
- Configure alerting, log retention, incident response, and privacy/legal review.
- Do not create a public admin account with a shared or committed password.

## Current limitations

The Admin UI remains an informational preview. The backend has bearer-token authentication and role checks, but the browser sign-in flow, MFA, session revocation, and complete production hardening are not finished. Docker health checks do not replace deployment verification.
