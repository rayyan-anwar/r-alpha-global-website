# R-Alpha Global: Master Pending Work

Last reconciled: 24 December 2026 (UTC)

## Production state

- Production website: https://r-alpha-global-website.vercel.app/
- Latest verified production deployment after homepage animation work: Vercel READY, HTTP 200.
- Homepage: 13 destination marks present; in-card infinity hover/focus state, card colour response and reduced-motion support verified in production. Feedback is placed at the right in production, but the permanent viewport-pinning correction is in PR #105 and is not deployed yet.
- Public API: `/api/ventures` returns HTTP 200 with 9 venture records. All 9 currently have `website_url: null`.
- Public CMS content: `/api/content?limit=100` returns HTTP 200 with an empty list (`[]`).
- API health incident #89: latest scheduled run #51 (25 Dec) failed. The homepage, Ecosystem, Contact and AIVora pages returned HTTP 200, but API `/ready` and `/health` returned HTTP 502 after retries. Render app logs show normal shutdown and later restart, consistent with Free-plan idle sleep/cold-start behaviour; this remains a likely explanation, not a confirmed provider diagnosis. PR #102 retry handling is merged. This branch extends readiness retry coverage to 10 attempts (10-second intervals) and liveness to 4 attempts. A later independent scheduled pass is still required.
- Render service `r-alpha-api`: provider `healthCheckPath` is blank. The connected Render tools do not expose a service-settings update action. Set it to `/ready` in the Render Dashboard.

## Recently completed

- PR #100 merged: all 13 homepage destination/card marks animate; the infinity transition stays inside each card; hover/focus/touch-active card colour changes are implemented; Feedback is fixed on the right and raised clear of the appearance controls.
- PR #100 verification: frontend build/type-check, backend tests and all four browser projects (Chromium desktop, Chromium mobile, Firefox, WebKit) passed.
- PR #102 merged: health monitor retries transient API failures, records attempt counts, runs `bash -n` before the check and has an 8-minute job timeout. Shell syntax and mocked 502/503 retry/recovery behavior were verified.
- PR #103 merged: dependency refresh completed for `lucide-react 0.577.0`, `@types/react 19.3.4`, `cryptography >=51.0.1,<52` and `pyotp >=2.12.5,<3.0`. Frontend build/type-check, backend tests and all browser projects passed.
- Feedback dock fix in review branch: portal the control directly to `document.body` and add a browser regression test that verifies its viewport coordinates do not change while scrolling. Desktop and mobile placement stays clear of the appearance dock.
- Superseded Dependabot PRs #16, #93, #96 and #97 were closed after the consolidated dependency update merged.

## P0: Production security and operations

1. Set Render API health-check path to `/ready` and verify two independent scheduled monitor passes after the incident. The latest monitor run #51 failed on `/ready` and `/health` (HTTP 502); a longer cold-start retry window is included in the current review branch.
2. Complete first production Super Admin bootstrap through the protected production setup process. Do not create default credentials.
3. Enroll and verify TOTP MFA for the Super Admin and confirm role boundaries.
4. Review actual production secret values and rotation, secure cookie flags, CSRF protection, CORS/origin allowlist and session behavior. Environment variable names are present, but secret values were not exposed or audited.
5. Complete a real contact-form submission and admin-inbox delivery test using an approved test message.
6. Verify contact abuse/rate limiting and spam protection.
7. Configure private object storage, upload access controls, malware quarantine/scanning, retention policy and access logging before enabling uploads.
8. Confirm the production database provider and configure off-site backups, alerting and a successful restore drill. No Render Postgres instance was found in the connected workspace; the API service has a `DATABASE_URL` variable, but its value/provider was not exposed. The scheduled backup run #41 was green only because the configuration step exited successfully while skipping the backup. Its logs show all five required GitHub secrets are absent: `BACKUP_DATABASE_URL`, `BACKUP_AWS_REGION`, `BACKUP_S3_BUCKET`, `BACKUP_AWS_ACCESS_KEY_ID`, `BACKUP_AWS_SECRET_ACCESS_KEY`. No dump or upload occurred. This branch changes missing configuration to an explicit failed job.

## P1: CMS, content and product operations

1. Publish reviewed, genuinely sourced technical-news/editorial records through the authenticated CMS.
2. Create and publish reviewed CMS pages. The public content endpoint currently contains no published records.
3. Review and populate destination URLs for the 9 venture records; all current `website_url` values are null.
4. Decide whether a full user invitation/provisioning workflow is required.
5. Improve the CMS page-builder preview if pixel-identical public preview is required.
6. Configure SMTP only if email notifications are part of the approved launch scope.

## Final acceptance

- Manual visual QA on desktop, tablet/iPad and mobile devices.
- Keyboard-only navigation, screen-reader labels, focus visibility and WCAG contrast review.
- Core Web Vitals and constrained-mobile performance review.
- Verify WebGL fallback and reduced-motion behavior on physical devices.
- Test all public links, navigation, CTAs, forms and interactive controls.
- Privacy/legal review and independent security assessment.

## Current release decision

The homepage animation/Feedback changes are live in production. The health-monitor retry and dependency updates are merged. The feedback viewport-pinning correction and longer API cold-start retry are in this review branch, not yet deployed. The site is **not yet 100% production-ready** while the P0 owner/provider tasks, CMS publishing, backup credentials and restore drill, the second post-fix health-monitor pass and final acceptance remain open.
