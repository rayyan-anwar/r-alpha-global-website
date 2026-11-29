# R-Alpha Website — Master Pending Work & Release Gate

Last checked: 29 November 2026. Frontend production deployment is live at https://r-alpha-global-website.vercel.app. Latest confirmed READY deployment before the current CSS compatibility cleanup: commit `ec0ebd344a3c60cd477159002d4ed42d3ddd2097`, Vercel deployment `dpl_93HzWj5efXLKhm2wiDiQ3DLnbzho`. CI run [46252377475](https://github.com/rayyan-anwar/r-alpha-global-website/actions/runs/46252377475) passed frontend build/typecheck, backend tests/migrations and Chromium/Firefox/WebKit mobile/accessibility smoke tests for that commit. CSS flex-alignment compatibility cleanup commit `5959fbf` is currently building and its CI run [46252963274](https://github.com/rayyan-anwar/r-alpha-global-website/actions/runs/46252963274) is in progress. CI evidence does not replace manual visual QA or production acceptance.

## Current verified repository state
- [x] Frontend build and typecheck in GitHub Actions
- [x] Backend tests and migration checks in GitHub Actions
- [x] Chromium, Firefox and WebKit smoke checks
- [x] Responsive/mobile and accessibility smoke checks
- [x] Public pages, venture profiles, contact page, admin UI foundations and Software Hub present in code
- [x] CSS orbital animation syntax correction committed
- [x] CI run 46092770919: frontend build/typecheck and backend tests/migrations passed
- [x] Re-run cross-browser accessibility suite after scroll-reveal timing fix (later successful run 46252377475)
- [ ] Verify CSS flex-alignment cleanup commit `5959fbf` in CI and production deployment

## P0 — Deployment and public preview
- [x] Owner hosting connection and GitHub project import completed
- [x] Compatible Next.js frontend deployed to Vercel
- [x] Record production URL and deployment commit; latest deployment history is available in Vercel
- [x] Stable free Vercel HTTPS URL is assigned: https://r-alpha-global-website.vercel.app
- [x] Keep `NEXT_PUBLIC_API_BASE_URL` empty until a backend is deployed and secured
- [ ] Verify HTTPS, homepage, all internal routes, navigation, theme, footer, privacy/terms and 404 on desktop and phone
- [ ] Contact form must clearly show unconfigured state; do not claim delivery

## P0 — Backend and database (before contact inbox/admin can be considered operational)
- [ ] Provision Python container hosting and managed PostgreSQL
- [ ] Configure secrets in host secret manager: JWT key, MFA encryption key, DB credentials
- [ ] Set `APP_ENV=production`, `SESSION_COOKIE_SECURE=true`, tested SameSite policy and exact `ALLOWED_ORIGINS`
- [ ] Apply Alembic migrations and verify `/health` and `/ready`
- [ ] Configure frontend API URL and confirm browser cookie/CORS relationship
- [ ] Bootstrap the first admin using a one-time secret outside Git/chat
- [ ] Verify contact form creates records and authorized inbox can view/status-update them
- [ ] Verify admin login/logout, MFA, recovery, expiry, revocation and CSRF enforcement
- [ ] Test RBAC against every sensitive route

## P1 — Production safety and operations
- [ ] Staging environment with real HTTPS hostnames
- [ ] Cookie, CSRF, CORS, trusted proxy and rate-limit tests
- [ ] Dependency, secret, container and static security scans; review findings
- [ ] Private persistent object storage for media; upload stays disabled until scanning/quarantine and access controls are implemented
- [ ] Configure automated backups, retention, off-site copy and alerting
- [ ] Restore a backup to isolated database and verify key records
- [ ] Uptime/error/security monitoring, log retention and incident plan
- [ ] Independent security review
- [ ] Privacy/legal/content review

## P1 — Quality and accessibility
- [ ] Manual keyboard and screen-reader review
- [ ] Verify focus states, contrast, alt text, headings and reduced-motion
- [ ] Physical phone and tablet visual QA across common browsers
- [ ] Lighthouse/Core Web Vitals, image and bundle review
- [ ] Confirm all public links, form errors, loading states and error pages

## P2 — Content and software launch
- [ ] Confirm venture descriptions/statuses with owner
- [ ] Verify news/editorial publishing, scheduling and rollback in staging
- [ ] Add actual app launch URLs only after deployment and smoke tests
- [ ] SEO titles/descriptions, canonical URL and search indexing checks
- [ ] Final public route/link QA

## Release approval
Launch only after critical gates above are verified and evidence recorded. Record deployment SHA, operator, date, environment, test results, backup/restore evidence, unresolved issues and rollback plan.

## Integrations and scope decisions
- [x] Shopify deliberately deferred until the owner explicitly requests connection; no Shopify dependency, product sync or checkout is part of this release.
- [ ] Figma master design file created, but editable screen construction is pending because the connected Figma Starter plan reached its MCP tool-call limit. Do not describe the file as a completed design yet.
- [x] Vercel team access approved; frontend deployment is live. Backend, database and operational launch gates remain open.
- Carryo and Adalo are not used as parallel website/app hosts for this Next.js repository; they would create a separate product surface rather than complete this codebase.

## External access blockers
Hosting provider account, DNS/domain controls, production secrets, managed database, storage and monitoring accounts require account-owner access. These are not assumed or simulated.
