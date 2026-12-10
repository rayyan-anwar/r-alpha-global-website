# R-Alpha Website — Master Pending Work & Release Gate

Last checked: 10 December 2026.

## Latest verified deployment

- Frontend production URL: https://r-alpha-global-website.vercel.app
- Latest frontend production commit: `87c7a7b596d7971fc94c65f65d5d0938b7999af7`
- Vercel deployment: `dpl_E74DKjeZt7xHB6TCPTnZc4fpjet6`, state READY, target production.
- Merged change: [PR #35](https://github.com/rayyan-anwar/r-alpha-global-website/pull/35), click-to-enter infinity welcome screen.
- PR CI run `48531379036`: all six jobs passed, including Chromium desktop/mobile, Firefox desktop, WebKit desktop, frontend typecheck/build and backend tests/migrations.
- Backend: Render service `r-alpha-api`, URL https://r-alpha-api.onrender.com, latest observed live deployment `dep-dcbeqpm1egvs73f38okg`.
- Database: Neon project `r-alpha-website`, default production branch `br-round-silence-bizw74f0`; application tables and Alembic version table are present.
- Vercel production same-origin API proxy settings are present: `NEXT_PUBLIC_API_PROXY_ENABLED=true`, `API_PROXY_TARGET=https://r-alpha-api.onrender.com`, and canonical `NEXT_PUBLIC_SITE_URL`.
- Render environment-variable names are present for `APP_ENV`, `DATABASE_URL`, `JWT_SECRET_KEY`, `MFA_ENCRYPTION_KEY`, `ALLOWED_ORIGINS`, `SESSION_COOKIE_SECURE` and `SESSION_COOKIE_SAMESITE`. Secret values were not read or exposed.

A READY deployment and passing CI do not replace live browser acceptance or a production security sign-off.

## Current verified state

- [x] Frontend production deployment is READY on Vercel.
- [x] PR #35 merged to main.
- [x] All six CI jobs passed for the PR head commit.
- [x] Exact Unicode `♾️` is used on the full-screen welcome screen and the glyph itself is animated.
- [x] Welcome screen waits for explicit click/tap entry and repeats on route changes.
- [x] Render API service exists and its latest recorded deployment is live.
- [x] Neon production branch exists and application schema/migrations are present.
- [x] Vercel same-origin API proxy environment variables are configured.
- [x] Contact inquiry, user, role, venture, CMS and audit tables exist.
- [ ] No administrator account exists yet; first-admin bootstrap is still required.
- [ ] No SMTP notification credentials are configured.
- [ ] Public API health/readiness and full browser-to-API request path have not been independently verified in this audit.
- [ ] Render service health-check path is not configured.
- [ ] Manual visual QA on physical desktop/mobile devices has not been recorded.

## P0 — Admin and core API acceptance

- [ ] Bootstrap the first administrator through the Render protected shell/environment using `backend/scripts/bootstrap_admin.py`; never put the password in Git, chat or frontend variables.
- [ ] Sign in and immediately enroll TOTP MFA; store one-time recovery codes securely.
- [ ] Verify admin login/logout, cookie attributes, CSRF token issuance/rotation and rejection, session expiry/revocation and role restrictions through the production same-origin proxy.
- [ ] Verify `/health` and database-backed `/ready` from the API host; configure Render health check to `/ready`.
- [ ] Confirm backend `ALLOWED_ORIGINS` contains exactly the production Vercel origin and validate actual Secure/SameSite cookie behavior.
- [ ] Submit a controlled contact test from the public website; verify it is stored and visible/status-updatable in the admin inbox.
- [ ] Keep the contact UI truthful: without SMTP, state that the inquiry is saved but email notification is unavailable.

## P1 — Production safety and operations

- [ ] Verify `APP_ENV=production`, unique JWT and MFA keys, database credentials, exact origin allow-list and cookie settings without disclosing secret values.
- [ ] Add private persistent object storage, malware scanning/quarantine, lifecycle cleanup and access logging before enabling media uploads.
- [ ] Configure automated backups, retention, private off-site copy, alerting and a successful isolated restore drill.
- [ ] Configure uptime, application/database/security monitoring, log retention and incident/rollback procedure.
- [ ] Configure trusted proxy handling and assess whether PostgreSQL login throttling is sufficient for the hosting topology.
- [ ] Run dependency, container, secret and static security scans; remediate findings.
- [ ] Complete independent security review and deployment-level authorization testing.
- [ ] Complete privacy, cookie, terms and applicable legal review.

## P1 — Quality, accessibility and performance

- [ ] Manual keyboard and screen-reader review.
- [ ] Verify contrast, focus visibility, headings, alt text and reduced-motion behavior.
- [ ] Physical phone/tablet and desktop visual QA across common browsers.
- [ ] Lighthouse/Core Web Vitals, image optimization and bundle review.
- [ ] Verify every public route, internal link, error/loading state, privacy/terms page and 404.
- [ ] Verify contact and feedback journeys end to end.

## P2 — Content and product launch

- [ ] Confirm venture descriptions and stages with the owner; keep planned products clearly labelled as planned/development.
- [ ] Verify editorial publishing, scheduling, revision history and rollback in staging.
- [ ] Add application launch URLs only after the applications are deployed and smoke-tested.
- [ ] Verify SEO metadata, canonical URL, sitemap and search indexing.
- [ ] Complete final public route/link/content review.

## Integration scope

- [x] GitHub is the source repository and CI system.
- [x] Vercel hosts the Next.js frontend and same-origin API proxy.
- [x] Render hosts the FastAPI backend.
- [x] Neon hosts the R-Alpha PostgreSQL database.
- [x] Shopify remains deferred unless explicitly requested.
- [ ] Figma editable master screens are not a release blocker for the live Next.js codebase; the website source remains authoritative until a design handoff is completed.
- Carryo and Adalo are not parallel hosts for this Next.js repository.
- The available Supabase project belongs to CampusPulse, not this R-Alpha website; do not connect or modify it for this release.

## External/account-owner actions

Admin bootstrap credentials, optional SMTP credentials, storage/backup destinations and any paid upgrades must be supplied or approved through the relevant provider's secure account interface. Do not ask the owner to paste secrets into chat. Do not enable paid plans or purchase a domain without explicit approval.

## Release approval

Do not call the CMS fully production-ready until the P0 and P1 gates are evidenced. Record deployment SHA, operator, date, environment, tests, backup/restore evidence, unresolved issues and rollback plan.
