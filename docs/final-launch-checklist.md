# R-Alpha Website — Final Launch Checklist

Last reconciled: 12 December 2026.

## Verified source and hosting

- [x] GitHub repository and main branch connected.
- [x] Next.js frontend deployed to Vercel.
- [x] FastAPI backend deployed to Render Free service `r-alpha-api`.
- [x] Neon production branch provisioned and migrated through `0010_content_scheduling`.
- [x] Vercel same-origin API proxy configured to target the Render API.
- [x] Public corporate pages, venture profiles, exact Unicode infinity mark and appearance controls implemented.
- [x] Admin CMS APIs and frontend modules implemented in source.
- [x] Latest previously verified frontend commit `6e2aed391062949ed9b77a301b3f29b4345be1d9` passed all six CI jobs and reached Vercel READY.
- [ ] Newer website search and CMS content-preview changes must pass CI and reach Vercel READY before they count as released.

## Owner budget

Budget is ₹0. Use existing accounts and free tiers only. Do not create paid services, upgrade plans, buy domains or enable billable integrations without explicit approval.

## Owner-controlled production admin

- [ ] Bootstrap the first administrator through Render's protected shell using `backend/scripts/bootstrap_admin.py`.
- [ ] Use an owner-controlled email and a unique strong password; never store credentials in Git, chat or frontend environment variables.
- [ ] Enroll TOTP MFA immediately and store recovery codes offline.
- [ ] Verify login/logout, CSRF, MFA recovery, expiry/revocation and each role's permissions through the Vercel proxy.

There are currently zero user accounts in the production database. No default administrator credentials exist.

## API, database and contact

- [ ] Verify public API `/health` and database-backed `/ready` from a browser/HTTP client.
- [ ] Set Render health-check path to `/ready` (current service setting is blank).
- [ ] Confirm exact `ALLOWED_ORIGINS`, JWT/MFA secrets, Secure/SameSite cookie behavior and trusted proxy configuration in the host dashboard without exposing secret values.
- [ ] Submit a controlled contact form and verify the inquiry is persisted and visible in the admin inbox.
- [ ] SMTP is not configured; email notification is unavailable. Do not claim that an email was sent.

## CMS and content

- [x] Page and section CRUD, ordering and visibility.
- [x] Page publish/archive and revision restore.
- [x] Editorial draft/edit/publish/archive/scheduling/revision workflow.
- [x] Venture lifecycle manager, contact inbox, user/role manager and audit viewer.
- [x] Private content preview in the page builder; this previews text/order, not exact public-template rendering.
- [ ] Create and review actual CMS page/editorial records after the owner admin is provisioned. The production database currently has zero CMS pages and zero editorial entries; public Next.js pages are separate.
- [ ] Verify all workflows in a real authenticated browser session.

## Media, backups and operations

- [x] Production media uploads fail closed while secure storage is unavailable.
- [ ] Provision private persistent object storage, malware scanning/quarantine, retention and access logging before enabling uploads.
- [ ] Configure automated database backups, off-site retention and alerting.
- [ ] Complete an isolated restore drill and record evidence.
- [ ] Configure uptime/error/security monitoring, log retention and incident response.
- [ ] Review trusted-proxy handling and abuse controls for public contact submissions.

## Quality, accessibility and legal

- [x] Automated CI lint, typecheck, build, backend/migration and cross-browser/mobile/accessibility checks passed for the previously verified commit.
- [ ] Run CI again for the latest search/CMS-preview commit.
- [ ] Physical phone/tablet visual QA across common browsers.
- [ ] Manual keyboard, screen-reader, focus and contrast review.
- [ ] Lighthouse/Core Web Vitals and bundle/image review.
- [ ] Privacy, cookie, terms and jurisdiction-specific legal review.
- [ ] Independent security assessment.

## Deferred by design

- AI assistant until an approved knowledge source, privacy/abuse controls and provider credentials/budget exist.
- Hindi translations until reviewed translation copy is ready.
- Production media uploads until storage safeguards exist.
- Additional 3D experiments until performance testing proves they are safe for mobile.
- SMTP notifications and paid external services until explicitly configured and authorized.

## Release approval

Do not call the website/CMS fully production-ready until all owner/provider, live authentication, contact, backup/restore, monitoring, accessibility, legal and independent security gates above are evidenced. Record exact commit SHA, deployment ID, operator, date, test environment, results and rollback plan.
