# Final launch checklist

## Verified by GitHub Actions

- [x] Frontend lint, route/profile verification, TypeScript typecheck, production build
- [x] Backend tests and database migration verification
- [x] Chromium, Firefox and WebKit browser smoke tests
- [x] Automated desktop/mobile viewport checks
- [x] Automated accessibility smoke tests

CI evidence: run 45053943263. This applies to the tested commit only, not a live deployment.

## Required before production launch

- [ ] Confirm hosting for frontend and backend/database
- [ ] Configure production secrets (JWT, MFA encryption, database credentials, allowed origins) using managed secrets
- [ ] Configure DNS, TLS, exact CORS/Origin allow-list, secure cookies and trusted proxy
- [ ] Deploy staging and verify login/logout/session expiry, MFA, CSRF rejection, admin roles, CMS publishing/scheduling and revision restore end-to-end
- [ ] Configure private production media storage, encryption, malware scanning/quarantine, access controls and retention
- [ ] Configure database backups, retention and alerting; complete an isolated restore drill
- [ ] Configure uptime/error/security monitoring, log retention and incident response
- [ ] Run dependency/container security scans and review results
- [ ] Complete manual keyboard, screen-reader, contrast and reduced-motion accessibility review
- [ ] Complete performance/Core Web Vitals and image/bundle optimization review
- [ ] Inspect deployed website on a physical phone and desktop: all pages, links, forms, navigation and visual layout
- [ ] Complete privacy, legal and content review
- [ ] Record deployment commit, results and rollback plan; approve launch

Do not publish shared/default admin credentials or commit production secrets, encryption keys, environment files, storage credentials or backup secrets. The CMS and media library remain development/staging foundations until these deployment and security gates are verified.
