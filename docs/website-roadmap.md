# R-Alpha Website Roadmap

This roadmap reflects the repository state as of 22 November 2026. A checked item means implementation exists in the codebase; it does not imply production deployment or complete operational verification.

## Corporate website

- [x] Next.js App Router, TypeScript and Tailwind foundation
- [x] Responsive corporate homepage and venture directory
- [x] Dynamic venture profile routes for AIVora, FORTIS, BotForge, Fortisni, COOKSY, VAYRO, R-Trade and R-Alpha Ayurveda
- [x] Mobile navigation and light/dark theme switcher
- [x] Homepage venture pillars and motion-aware visual interactions
- [x] Corporate overview and information pages
- [x] SEO metadata, sitemap and crawler directives
- [x] Editorial news and article routes with dynamic sitemap entries
- [ ] Full accessibility audit (keyboard, screen reader, contrast and reduced-motion review)
- [ ] Performance audit (Core Web Vitals, image optimization and bundle budgets)
- [ ] Cross-device visual QA and content review

## Backend and CMS foundations

- [x] FastAPI and PostgreSQL foundation with SQLAlchemy and Alembic
- [x] Authentication, role checks and MFA foundations
- [x] HttpOnly browser session cookie and signed CSRF request-token implementation
- [x] Admin audit log and protected user/contact workflows
- [x] Venture, page and section management APIs
- [x] Editorial content workflows and public content endpoints
- [x] Page/content revision snapshots and restore endpoints
- [x] Frontend admin workspace integrations for implemented workflows
- [ ] Staging verification of cookie attributes, CSRF rejection, logout and session expiry
- [ ] End-to-end tests for admin workflows against a staging-like environment
- [ ] Distributed rate limiting and monitoring/alerting verification

## Media library

- [ ] Upload endpoint with strict format allow-list, size limits and file-signature inspection
- [ ] Storage adapter for persistent local development storage and private S3-compatible production storage
- [ ] Media metadata model, migration and audit events
- [ ] Authenticated list, upload, preview, metadata update and soft-delete APIs
- [ ] Admin media UI connected to the APIs
- [ ] Upload rejection, authorization, storage failure and orphan-cleanup tests
- [ ] Malware quarantine/scanning policy before accepting untrusted public uploads

The current Admin Media page is intentionally a capability preview. Uploads are disabled and no files are stored through that page.

## Release and operations

- [x] GitHub Actions CI for frontend typecheck/build and backend tests/migration verification
- [x] Docker-based local backend/database workflow
- [x] Example environment files and deployment-readiness documentation
- [ ] Verify backup creation, retention and a complete restore drill
- [ ] Configure production secrets, domain, TLS, trusted proxy and private object storage
- [ ] Deploy a staging environment and run smoke/security tests
- [ ] Production deployment and post-deploy monitoring

## Release gate

Do not describe the website or CMS as production-ready until media/security work, staging verification, backup restore drill, accessibility/performance review, staging smoke tests and production configuration have been completed. CI success applies only to the exact commit tested and does not prove deployment readiness.
