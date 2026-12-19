# R-Alpha Website — Master Pending Work & Release Gate

**Last reconciled:** 19 December 2026  
**Repository:** `rayyan-anwar/r-alpha-global-website`  
**Production frontend:** https://r-alpha-global-website.vercel.app  
**API:** https://r-alpha-api.onrender.com

## Verified current release

- Main branch frontend commit before the design integration: `0ccf01d54302602a0f1c555d757c01e8ac390b1c`. Premium editorial design PR #54 was merged on 19 December as commit `1aa99f5ffcc960f90d16c7ddae97da60af3980e8`; verify its production deployment separately.
- Vercel production deployment `dpl_8eRh11mnKHhTY1UhAGoGBUN49Fvo` is `READY` for that commit.
- GitHub Actions Website CI run `50309154762` (run #1077) passed all six jobs on the current commit: frontend dependency audit/lint/typecheck/build and route verification, backend tests/migration verification, Chromium desktop/mobile, Firefox desktop and WebKit desktop. The run also passed the comprehensive route/responsive audit in Chromium desktop.
- The 18 December responsive release comment records a full responsive audit at 320, 360, 375, 390, 430, 760, 768, 820, 834, 900, 1024, 1280 and 1440px, plus public, venture and admin-entry route checks at 320, 768, 834, 1024 and 1440px. Checks include horizontal overflow, off-screen controls, accessible button names, placeholder links and internal-link responses.
- Production Pulse API was rechecked after deployment: HTTP 200, 80 stories, 9 of 10 configured publishers available in the sampled response, and no raw HTML or known publisher-navigation fragments in the 80 checked summaries. Publisher availability can vary.
- The production homepage, Pulse, Updates and Ventures routes returned HTTP 200 after the current deployment.
- PR #54, PR #71 and PR #72 are merged. Do not re-merge them.
- Render API service `r-alpha-api` (`srv-dca42tjrjlhs738o9lv0`) has auto-deploy disabled and remains live on backend commit `8e3e1913368b0e2c6e89eacc164179b6f2988fcd`.
- The source exposes `/health` and database-backed `/ready`; Render's provider health-check path is still blank. Verify the live readiness endpoint before setting the provider path to `/ready`.
- Production database migration head `0012_seed_cace_venture`, CACE venture row and editorial `source_url` column were independently recorded as verified on 14 December. Do not re-run migrations just to close stale tracking text.
- The production frontend is live. The CMS/admin and supporting operations are not fully launch-approved.

## Implemented and verified in source

- Corporate, technology, research, ecosystem, venture, careers, updates and contact routes.
- Nine venture profiles: AIVora, FORTIS, CACE, BotForge, Fortisni, COOKSY, VAYRO, R-Trade and R-Alpha Ayurveda.
- Immersive 3D globe with nine venture orbits, drag/zoom, labels, venture detail panel and accessible directory.
- Twenty-one appearance themes, custom appearance controls, cursor options and a 38-style motion library with individual branded previews and seven cinematic reveal presets.
- Natural scrolling default; reduced-motion and data-saving preferences respected.
- Responsive navigation, hero and utility controls with touch-safe placement and lightweight universe fallback.
- R-Alpha Pulse mood filters, stories, community game gallery/submission flow and infinity-core animation safeguards.
- Site search, SEO metadata, sitemap and crawler directives.
- Device Health dashboard and technical newsroom/intelligence API integration.
- Private admin/CMS source: page/section editing, revisions, editorial workflows, venture manager, contact inbox, user/role manager, audit logs and media inventory.
- Production media upload is intentionally fail-closed.

## Remaining release gates

### P0 — Owner/provider operations

1. Bootstrap the first Super Admin through the protected Render shell using `backend/scripts/bootstrap_admin.py`. This requires the owner's chosen email, name and a unique password; never put credentials in Git or chat.
2. Enroll TOTP MFA immediately, store recovery codes offline and verify sign-in, sign-out, session expiry/revocation, CSRF and role boundaries.
3. Review production JWT/MFA encryption secrets, exact allowed origins, secure cookie/SameSite settings and trusted-proxy configuration in Render. Secret values must not be exposed.
4. Verify live `/health`, `/ready` and the Vercel same-origin API proxy; then set Render's provider health-check path to `/ready`. The connected Render tools do not expose a service-settings update operation.
5. Submit a controlled contact inquiry and verify persistence and admin inbox triage. SMTP is not configured, so email notifications are unavailable. Add and verify public abuse/rate-limit protection before broad launch.
6. Configure private persistent object storage, malware scanning/quarantine, retention and access logging before enabling production uploads.
7. Configure real off-site database backup credentials/destination, execute a dump and upload, validate it, configure alerts, then complete an isolated restore drill. A successful workflow/configuration check alone is not proof of a usable backup.
8. Verify hourly monitoring and incident alert delivery. Do not close the monitoring issue without fresh production evidence.

### P1 — Content and product completeness

1. Add reviewed, genuinely sourced editorial records through the authenticated CMS; the last production snapshot recorded zero published editorial entries.
2. Add the required CMS page records and verify public rendering.
3. Decide whether public ecosystem/project cards must become database-driven; they are currently authored in the frontend and are not guaranteed to reflect admin venture edits.
4. Decide whether the admin user module needs invitation/self-service provisioning; current source supports user visibility and role/access changes but not a complete invitation flow.
5. Improve the private page-builder preview if pixel-identical public-template preview is required; current preview is content and section-order oriented.
6. Configure SMTP only if email notifications are required.

### P1 — Final acceptance

1. Perform human visual review on real desktop, tablet/iPad and mobile devices. Automated viewport checks do not prove visual quality on physical hardware.
2. Manually review keyboard-only operation, screen-reader labels/reading order, focus visibility and contrast.
3. Measure Core Web Vitals and performance on constrained mobile hardware; check WebGL fallback, animation visibility and reduced-motion behavior.
4. Complete privacy/legal review and an independent security assessment.
5. Recheck every navigation destination, CTA, menu, form and interactive control against production.

## Open pull requests

- PR #69 is stale and non-mergeable. Its Pulse RSS sanitizer and accessible mood/category filter changes are already on `main` with regression coverage. Current `main` also has the newer responsive header, Pulse animation/reduced-motion styles, Style editor styling, global Universe toggle ownership and browser tests. The remaining PR #69 diff is not safe to merge wholesale because it is based on an older stylesheet and includes unrelated removals/overrides. The additive-only policy and locked design baseline are being added through a clean integration PR; close PR #69 as superseded after that PR is merged.
- PR #54 premium editorial design system was merged on 19 December. Its CSS import is intentionally last after `globals.css` and `mobile-polish.css`.
- Open Dependabot PRs must be assessed individually with CI and compatibility checks. Do not bulk-merge dependency updates.

## Intentionally gated or deferred

- Public AI assistant until approved knowledge sources, privacy/abuse controls and a funded provider/API plan exist.
- Hindi UI until reviewed translations are ready.
- Live technology telemetry/maps until reliable licensed data sources and refresh terms are established.
- Production media uploads until storage and scanning safeguards are operational.
- Heavy always-on 3D or blocking entry overlays; the website must remain usable without WebGL and optional motion.

## Release decision

The frontend is deployed and automated responsive/browser CI is passing. The overall website/CMS must not be described as fully production-ready until owner-controlled administrator/MFA setup, live security acceptance, contact abuse controls, secure media operations, verified backups and restore, monitoring, manual accessibility/performance review, privacy/legal review and independent security review are complete.
