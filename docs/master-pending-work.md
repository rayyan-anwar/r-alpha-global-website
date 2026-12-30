# R-Alpha Global: Master Pending Work

**Last reconciled:** 30 December 2026 (UTC)  
**Repository:** `rayyan-anwar/r-alpha-global-website`  
**Production:** https://r-alpha-global-website.vercel.app/

## Product and design baseline

- Preserve the black/midnight and gold identity, homepage composition, typography and responsive layouts.
- Preserve the infinity reveal, Universe/globe experience, orbit effects and accessible CSS fallback.
- Keep one three-bar site navigation. The nine Style Studio section shortcuts belong inside Style Studio, not the site menu.
- Keep Light and Dark as explicit theme choices; Style Studio has nine numbered sections and 23 theme choices.
- Keep feedback as a normal permanent footer action, not a floating viewport dock.
- Keep Updates limited to work that is actually verified.
- Prefer small, additive changes and run desktop, tablet and mobile coverage before merging.

## Verified release state

- Latest main commit: `f559d9e893a88a093c5a2b5741e60f3d2e2071f2`.
- Vercel production deployment `dpl_9Peah4PfpEma4EUnGaScsguP7Xz2`: **READY**.
- Render API deployment `dep-dcq6kq3l550s73ant6qg`: **LIVE**, same main commit.
- PRs #113–#120 have been merged. Dependency updates were reconciled and tested. The merged touch-cursor fix uses capture-phase pointer events and a stable feedback window; its regression test uses real pointer movement on WebKit.
- The venture website URL path is now complete in source: HTTP/HTTPS-only validation, admin clearing support, safe external URL checks and public rendering on static venture profiles.
- The production database is at migration `0012_seed_cace_venture`. It contains nine venture rows, zero user accounts, zero CMS pages, zero editorial entries and blank `website_url` values on all nine ventures.
- Render rollout logs show `/api/content` and `/api/ventures` returning HTTP 200. No application error-level logs were found during the rollout window.
- Health incident #111 was closed after two consecutive successful scheduled health-monitor runs (#67 and #68). Keep monitoring enabled.
- Main-branch protection is **disabled** (`protected=false`; no repository rulesets found).
- Scheduled backup run #48 failed closed because the required database/AWS secrets are missing.

## Completed in source and automated coverage

- Responsive corporate pages, global navigation, search, footer and feedback action.
- Nine venture profiles and the 3D globe/orbit experience with non-WebGL and reduced-motion fallbacks.
- Style Studio themes, nine sections, cursor controls, motion presets and responsive behavior.
- Motion Lab previews for button squeeze, loading shimmer, basket fly, sticky book bar, instant form, sliding tabs, count-up numbers, scroll reveal, send-to-sent and filling heart.
- R-Alpha Pulse story controls, carousel and API response coverage.
- Role-aware CMS source for pages/sections, editorial workflows, ventures, contact inbox, users/roles, audit logs and media inventory.
- Website URL validation, safe external link rendering and touch-cursor regression fixes.

## P0 — owner/provider actions required

These cannot be completed safely from a repository commit alone:

1. **Render health check:** set the provider health-check path to `/ready` in the Render Dashboard. Auto-deploy remains disabled.
2. **First administrator:** run `backend/scripts/bootstrap_admin.py` through the protected Render shell using owner-controlled credentials. Never put credentials in Git or chat.
3. **MFA/security acceptance:** enroll TOTP MFA, store recovery codes offline, and verify cookies, CSRF, login/logout, session expiry/revocation, role boundaries, CORS and trusted-proxy configuration.
4. **Main branch protection:** enable required PR review and required CI checks. GitHub currently reports `main.protected=false`.
5. **Backups:** configure `BACKUP_DATABASE_URL`, `BACKUP_AWS_REGION`, `BACKUP_S3_BUCKET`, `BACKUP_AWS_ACCESS_KEY_ID` and `BACKUP_AWS_SECRET_ACCESS_KEY`; provide an off-site destination, run a real encrypted backup, validate it and complete an isolated restore drill. Do not weaken the fail-closed workflow.
6. **Contact operations:** verify a controlled live submission and admin inbox workflow. SMTP is not confirmed configured.
7. **Media safety:** configure private persistent storage, malware scanning/quarantine, retention and access logging before enabling uploads.
8. **Manual acceptance:** physical desktop/tablet/mobile review, keyboard and screen-reader review, contrast/focus, constrained-mobile performance/Core Web Vitals, privacy/legal review and independent security assessment.

## P1 — content and product decisions

1. Bootstrap the administrator, then create and publish reviewed CMS pages.
2. Publish genuinely sourced editorial records with accurate publisher attribution. Do not fabricate articles.
3. Add approved destination URLs to the nine venture records. The current values are blank; do not invent destinations.
4. Decide whether user management needs a full invitation/provisioning workflow.
5. Decide whether the page-builder preview must become pixel-identical to each public template.
6. Configure SMTP only if email notifications are required.
7. Consider multilingual UI or a public R-Alpha assistant only after approved knowledge sources, privacy/abuse controls and operating budget are defined.

## Aceternity Liquid Glass integration

- `@aceternity/liquid-glass` is **not installed**.
- The repository uses a custom CSS design system without a shadcn/Tailwind setup. Existing glass treatments are custom and are not the Aceternity component.
- Do not run the shadcn add command blindly or introduce Tailwind preflight that resets the current UI. If still required, establish compatible configuration in an isolated branch and verify all existing design and responsive tests.

## Release decision

The public frontend and API are live. The current database migration and deployment are verified. **The full CMS/platform is not production-launch-approved** while administrator bootstrap, MFA/security, branch protection, backups/restore, approved content/URLs and manual acceptance remain open.
