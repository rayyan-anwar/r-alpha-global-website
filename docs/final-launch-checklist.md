# R-Alpha Website — Final Launch Checklist

**Last reconciled:** 17 December 2026.

## Verified source and frontend hosting

- [x] GitHub repository and main branch connected.
- [x] Production homepage and eight representative routes returned HTTP 200 on 17 December 2026.
- [x] Next.js frontend deployed to Vercel.
- [x] Latest production frontend deployment reached Vercel `READY`: commit `b0a3f286a891dae3a090c42f2e86380e45fee2a8`, deployment `dpl_22KGp1bWjJiRp3hPmANgyJFXZX17` (17 December 2026). The previous application-content release is commit `0403a8858719873808c0fdbd8f3d9116b73f267e`.
- [x] Nine public venture profiles, including CACE, exist in frontend source.
- [x] Nine-node orbital globe experience, drag/zoom, hover labels, detail panel and accessible venture directory implemented and deployed.
- [x] Cursor visibility and natural-scroll correction deployed.
- [x] Server-rendered News, Technology News, Intelligence Hub and sitemap now use server-only `API_PROXY_TARGET`.
- [x] Admin CMS APIs and frontend modules implemented in source.
- [x] PR #42's six CI jobs passed before merge. The post-merge main workflow is being checked separately.

## Owner budget

Budget is ₹0. Use existing accounts and free tiers only. Do not create paid services, upgrade plans, buy domains or enable billable integrations without explicit approval.

## Backend and database deployment

- [x] FastAPI backend deployed on Render.
- [x] Neon production branch provisioned.
- [ ] Deliberately deploy the current backend source. Render auto-deploy is disabled.
- [ ] Apply Alembic migrations 0011 and 0012 through the backend startup command.
- [ ] Verify production migration head is `0012_seed_cace_venture`, `content_entries.source_url` exists and the CACE venture row is present.
- [ ] Verify public API `/health` and database-backed `/ready`.
- [ ] Set Render health-check path to `/ready` after confirming live readiness.

The live database currently reports migration head `0010_content_scheduling`, eight venture rows, zero user accounts, zero CMS pages, zero editorial entries, one contact inquiry and zero media assets.

## Owner-controlled production admin

- [ ] Bootstrap the first administrator through Render's protected shell using `backend/scripts/bootstrap_admin.py`.
- [ ] Use an owner-controlled email and a unique strong password; never store credentials in Git, chat or frontend environment variables.
- [ ] Enroll TOTP MFA immediately and store recovery codes offline.
- [ ] Verify login/logout, CSRF, MFA recovery, expiry/revocation and each role's permissions through the Vercel proxy.

There are currently zero user accounts in the production database. No default administrator credentials exist.

## API, database and contact

- [ ] Confirm exact `ALLOWED_ORIGINS`, JWT/MFA secrets, Secure/SameSite cookie behavior and trusted proxy configuration in the host dashboard without exposing secret values.
- [ ] Verify the same-origin Vercel API proxy for public and authenticated routes.
- [ ] Submit a controlled contact form and verify the inquiry is persisted and visible in the admin inbox.
- [ ] Review public contact abuse/rate-limit protection.
- [ ] SMTP is not configured; email notification is unavailable. Do not claim that an email was sent.

## CMS and content

- [x] Page and section CRUD, ordering and visibility.
- [x] Page publish/archive and revision restore.
- [x] Editorial draft/edit/publish/archive/scheduling/revision workflow.
- [x] Venture lifecycle manager, contact inbox, user/role manager and audit viewer.
- [x] Private content preview in the page builder; this previews content/order, not exact public-template rendering.
- [ ] Create and review actual CMS page/editorial records after the owner admin is provisioned. The production database currently has zero CMS pages and zero editorial entries.
- [ ] Verify all workflows in a real authenticated browser session.
- [ ] Connect public venture directory cards to admin-managed venture data; current public cards remain frontend-authored.
- [ ] Add a complete user invitation/provisioning workflow if multiple administrators/editors must be created through the UI.

## Media, backups and operations

- [x] Production media uploads fail closed while secure storage is unavailable.
- [ ] Provision private persistent object storage, malware scanning/quarantine, retention and access logging before enabling uploads.
- [ ] Configure automated database backups, off-site retention and alerting. Latest scheduled workflow run #41 skipped the actual backup because all five required secrets were absent; no dump was created.
- [ ] Complete an isolated restore drill and record evidence.
- [ ] Configure uptime/error/security monitoring, log retention and incident response.
- [x] Production readiness/liveness monitor succeeded in run [#50009836763](https://github.com/rayyan-anwar/r-alpha-global-website/actions/runs/50009836763); incident #20 closed based on this evidence.
- [ ] Configure Render provider health-check path to `/ready`; current Render service setting is blank. Latest scheduled monitor run #51 returned HTTP 502 for both API `/ready` and `/health` after retries.
- [ ] Verify hourly monitor cadence; latest listed run at review time was #50009836763 (08:25 UTC).
- [ ] Configure actual backup credentials and destination. Run #49950785171 passed only the configuration-check step; PostgreSQL client install, AWS credentials, dump validation and upload were skipped, so no backup is evidenced.
- [ ] Complete the remaining release gates tracked in [issue #70](https://github.com/rayyan-anwar/r-alpha-global-website/issues/70).

## Quality, accessibility and legal

- [x] Automated CI lint, typecheck, build, backend/migration and Chromium desktop checks passed on main commit `b0a3f286a891dae3a090c42f2e86380e45fee2a8` (run #50087631992). Firefox, WebKit and Chromium mobile browser checks were still running at the latest inspection; do not mark the run fully passed until they finish.
- [x] Automated accessibility scans and mobile overflow checks are included in CI.
- [ ] Physical phone/tablet visual QA across common browsers.
- [ ] Manual keyboard, screen-reader, focus and contrast review.
- [ ] Lighthouse/Core Web Vitals and bundle/image review.
- [ ] Privacy, cookie, terms and jurisdiction-specific legal review.
- [ ] Independent security assessment.

## Deferred by design

- AI assistant until an approved knowledge source, privacy/abuse controls and provider credentials/budget exist.
- Hindi translations until reviewed translation copy is ready.
- Production media uploads until storage safeguards exist.
- Live technology telemetry until reliable/licensed data sources exist.
- SMTP notifications and paid external services until explicitly configured and authorized.

## Release approval

The public frontend is live on Vercel deployment `dpl_22KGp1bWjJiRp3hPmANgyJFXZX17` (READY). The deployed Render backend source includes `/ready`, but the provider health-check setting remains blank. Backend migrations, owner admin bootstrap, live authentication, contact abuse controls, actual backup/restore, monitoring cadence, accessibility, legal and independent security gates remain open. Do not call the CMS or full platform fully production-ready until those gates are evidenced. Record exact commit SHA, deployment ID, operator, date, test environment, results and rollback plan.
