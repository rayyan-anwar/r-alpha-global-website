# Production security audit

**Scope:** Static review of the repository implementation. This document is not a penetration-test report, independent security certification, or production sign-off.

**Review status:** Source-level review performed 2026-11-23. Deployment-dependent controls remain unverified because no production host, database, domain, or secrets have been configured.

## Findings and release decisions

### P0 - No confirmed exploitable critical issue in this source review

No claim of complete security is made. CI success verifies automated checks on a commit; it does not establish production security.

### P1 - Required before exposing administrative services

- **Production secrets:** Configure unique JWT and Fernet MFA keys, database credentials, and exact HTTPS allowed origins in a managed secret store. Never use development defaults.
- **Session and CSRF topology:** Verify cookie Secure, HttpOnly, SameSite and Path attributes against the real frontend/API domains. Exercise login, logout, expiry, revocation, CSRF issuance/rotation and rejection of missing or invalid CSRF tokens in staging.
- **Trusted proxy and client IP:** Configure trusted proxy handling only for known proxy hops. The current login limiter uses the socket peer address and deliberately does not trust arbitrary forwarding headers.
- **Admin bootstrap:** Create the first administrator through the documented one-time bootstrap procedure, enable MFA immediately, and verify role boundaries. Do not publish shared/default credentials.
- **Contact endpoint abuse controls:** The public contact endpoint validates payloads and has a honeypot, but no application-level rate limit or abuse-monitoring integration was found in the reviewed route. Add an edge/WAF or shared-store rate limit before accepting public traffic at scale.
- **Media storage:** The current adapter is private local filesystem storage. Do not enable production uploads on ephemeral host storage. Add private object storage, malware scanning/quarantine, lifecycle cleanup and monitoring first.
- **Backup and restore:** Configure protected backup credentials and destination, retention, alerting and a scheduled restore drill. The GitHub workflow is configuration-dependent and has not been run against a real production database or bucket.
- **Monitoring and response:** Configure uptime, application/database errors, security events, log retention, alert routing and an incident/rollback procedure.

### P2 - Required before production sign-off

- Run dependency and container vulnerability scans; review and remediate findings.
- Perform independent security review and deployment-level API authorization tests for every role.
- Verify rate limiting under concurrent traffic and across multiple application instances.
- Verify request-size limits, timeouts and upload behavior at the reverse proxy/host layer.
- Confirm database network isolation, least-privilege credentials, encryption and backup recovery.
- Perform manual keyboard, screen-reader, contrast and reduced-motion checks.
- Run performance and Core Web Vitals checks against the deployed site.
- Complete privacy, cookie, terms and applicable legal review before collecting personal information.

## Existing security foundations observed in source

- Argon2 password hashing and short-lived signed admin session tokens.
- HttpOnly browser session cookie; frontend session token is not stored in local storage.
- Signed CSRF token cookie and header matching for unsafe cookie-authenticated requests.
- Exact-origin allow-list checks and credentialed CORS configuration.
- PostgreSQL-backed login attempt throttling keyed by client peer IP and normalized account email.
- TOTP MFA, encrypted authenticator secrets, hashed one-time recovery codes and replay prevention.
- Database-backed admin sessions, expiry/revocation and audit events.
- Role-protected administrative APIs.
- Media type/signature validation, size limit, protected retrieval and soft deletion in the development storage adapter.
- Request correlation IDs, private API no-store headers and baseline security response headers.

These are implementation observations, not proof that all deployment paths are correctly configured or free of vulnerabilities.

## Public preview restrictions

A frontend-only public preview may be deployed separately from the administrative backend. Keep CMS administration, media uploads and contact submission clearly unavailable until the API and its dependencies are securely deployed and tested. Do not show a success state for a message that has not been accepted by the API.

## Evidence and follow-up

- CI workflow: `.github/workflows/ci.yml`
- Deployment gates: [deployment-readiness.md](./deployment-readiness.md)
- Release checklist: [final-launch-checklist.md](./final-launch-checklist.md)
- Backup procedure: [backup-recovery.md](./backup-recovery.md)
- CMS workflow test matrix: [cms-workflow-test-matrix.md](./cms-workflow-test-matrix.md)

Re-run this review after material authentication, authorization, storage, middleware or deployment changes. Record the exact commit and test environment for every release decision.
