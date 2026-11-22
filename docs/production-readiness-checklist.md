# Production readiness checklist

This checklist is an operational gate, not a statement that production deployment is complete. Confirm each item in the target environment and record evidence before launch.

## Repository and CI

- [x] Main-branch GitHub Actions CI is configured for frontend type-check/build and backend tests/migrations.
- [x] CI was observed passing for the latest backup-runbook commit.
- [ ] Re-run CI after every subsequent change; review full job logs if a run fails.
- [ ] Pin dependencies and review automated dependency/security alerts.
- [ ] Confirm branch protection, required checks and review rules for the default branch.

## Hosting and DNS

- [ ] Choose production frontend/backend hosting and document regions.
- [ ] Configure canonical domain, DNS, TLS, redirects and CDN/WAF.
- [ ] Set production API base URL and exact allowed origins.
- [ ] Validate HTTPS from browser and API clients; no mixed-content requests.
- [ ] Configure staging environment separate from production.

## Secrets and authentication

- [ ] Set unique high-entropy JWT secret; do not reuse development values.
- [ ] Set unique Fernet-compatible MFA encryption key and store its recovery copy securely.
- [ ] Enable secure session cookies; review SameSite and domain/path attributes.
- [ ] Confirm MFA enrollment, recovery and session revocation flows in staging.
- [ ] Review RBAC for every admin API and sensitive action.
- [ ] Confirm secret rotation and administrator offboarding procedures.

## Database

- [ ] Provision managed PostgreSQL, private networking and least-privilege users.
- [ ] Apply migrations and verify schema version.
- [ ] Set connection limits, timeouts and monitoring.
- [ ] Confirm database backups, retention, encryption and restore drill.
- [ ] Record recovery point objective (RPO) and recovery time objective (RTO).

## Backups and recovery

- [x] Repository contains local backup/restore scripts and scheduled-backup workflow.
- [ ] Configure backup Actions secrets and run a manual workflow.
- [ ] Verify uploaded backup and checksum in the private destination.
- [ ] Configure bucket versioning, lifecycle and access policy.
- [ ] Perform a restore to an isolated database and validate key workflows.
- [ ] Add alerting for failed/missed backups and document escalation.

## Application security

- [ ] Complete threat model and review authentication, authorization, CSRF and rate limits.
- [ ] Run dependency, secret, static-analysis and dynamic security scans.
- [ ] Review security headers and CSP; validate actual frontend routes and third-party scripts.
- [ ] Check contact form abuse protections, spam controls and data retention.
- [ ] Validate logging excludes credentials, tokens, MFA secrets and personal data.
- [ ] Review administrator audit trail coverage and export access.
- [ ] Establish vulnerability response, patching and incident communications.

## CMS/media

- [x] Media upload route is visibly marked as not enabled in admin.
- [ ] Implement server-side media storage and metadata persistence.
- [ ] Validate content signatures, type allow-list, limits and permissions.
- [ ] Add quarantine/scanning and controlled public delivery.
- [ ] Verify draft/preview/publish, revision/rollback and approval workflow end-to-end.
- [ ] Ensure deletion safeguards for referenced content.

## UX, accessibility and performance

- [ ] Test responsive layouts on mobile, tablet and desktop.
- [ ] Keyboard navigation, focus indicators, screen-reader labels and reduced-motion support.
- [ ] Check contrast, alt text, headings, landmarks and form errors.
- [ ] Run Lighthouse on production-like pages and record scores.
- [ ] Check Core Web Vitals, caching, image optimization and loading behavior.
- [ ] Verify all navigation, external links, 404 and error states.

## Launch decision

Launch only after staging validation, security review, successful restore drill, monitoring/alerting, legal/privacy review, and a documented rollback plan. Keep the media upload feature disabled until its storage and security acceptance gates pass.
