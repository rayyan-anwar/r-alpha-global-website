# R-Alpha Global Website — Feature and Production Audit

**Audit date:** 13 December 2026  
**Repository:** `rayyan-anwar/r-alpha-global-website`  
**Production URL:** https://r-alpha-global-website.vercel.app

## Executive status

The public website is deployed and the main front-end feature set is substantially implemented. The latest production deployment for commit `dff04fa1cc434fdb96d97f734e319b8cc757a882` reached Vercel `READY`. PR #42 passed its six-job CI matrix before merge. The post-merge main workflow run `49083834597` passed all six jobs after the 21-theme release.

The website is **not yet fully production-approved**. The public frontend and the backend/database are on different release states: Render auto-deploy is disabled, the production database is still at migration `0010_content_scheduling`, and the production CMS has no administrator or editorial records.

## User-requested features checked

| Feature | Source status | Production status / notes |
|---|---|---|
| Corporate, technology and venture experience combined | Implemented | Live |
| Nine venture profiles, including CACE | Implemented | Public routes exist; production database still has eight rows until the new migration is deployed |
| Central 3D globe with venture orbits | Implemented | Live in the latest Vercel deployment |
| Nine individual venture orbit paths | Implemented | Live; aligned to the nine public venture profiles |
| Drag-to-rotate and wheel zoom | Implemented | Browser-tested; physical-device visual QA remains outstanding |
| Hover labels and click-to-open venture detail panel | Implemented | Browser-tested |
| Keyboard-accessible venture directory | Implemented | Browser-tested; WebGL canvas is not the only navigation path |
| Cursor visibility and natural scrolling | Implemented | Live; native pointer remains until the custom pointer initializes, natural scrolling is the default |
| Appearance editor | Implemented | Twenty-one themes including premium Nebula, font choices, custom RGB/gradient controls, glass treatments and high-contrast default |
| Motion and interaction effects | Implemented | User-selectable motion/effect presets; reduced-motion preferences are respected |
| Style/3D controls | Implemented | Fixed controls with activity-based visibility and mobile placement checks |
| Device Health | Implemented | Dedicated `/device-health` page; automatic refresh every 30 seconds |
| Technical News and Intelligence Hub | Integration implemented | Server-side API connection fixed; production currently has zero published editorial entries |
| Site search | Implemented | Searches the public destination directory and published content exposed by the API |
| Updates journal | Implemented | Must remain limited to verified changes |
| Admin CMS | Implemented in source | Not operationally accepted: zero production admin users and zero CMS page records |
| Contact inbox | Implemented | One inquiry is stored in production; SMTP notifications are not configured |
| Media library | Inventory implemented | Production uploads deliberately disabled until secure storage and malware scanning are ready |

## Important code and release changes

- PR #39: introduced the venture-orbit concept around the central globe.
- PR #41: corrected custom cursor visibility and restored natural scrolling as the default.
- PR #43: corrected server-side News, Technology News, Intelligence Hub and sitemap API resolution to use the configured `API_PROXY_TARGET`.
- PR #42: completed the nine-venture orbital experience with drag, zoom, hover labels, detail panel, accessible directory and regression tests.
- PR #44: added an idempotent CACE seed migration after the editorial source URL migration. It is merged to source but has **not** been applied to production.

## Production evidence snapshot

### Vercel

- Project: `r-alpha-global-website`
- Latest production commit: `dff04fa1cc434fdb96d97f734e319b8cc757a882`
- Deployment: `dpl_EkmEneBp526uSArX7NjRDrRZm869`
- State: `READY`
- Vercel production environment has the same-origin API proxy enabled and a server-only `API_PROXY_TARGET`. It does not have `NEXT_PUBLIC_API_BASE_URL`; PR #43 fixed server-rendered pages to use the configured server target.

### Render and Neon

- Render API service: `r-alpha-api` (`srv-dca42tjrjlhs738o9lv0`)
- Latest observed live backend deployment commit: `973fbbd`
- Render auto-deploy: disabled
- Render health-check path: blank; it should be configured to `/ready` after live readiness verification.
- Neon production migration head: `0010_content_scheduling`
- Current source migration head: `0012_seed_cace_venture` (includes `0011_editorial_source_url`)
- Production database snapshot: 7 role definitions, 8 venture rows, 0 user accounts, 0 CMS pages, 0 editorial entries, 1 contact inquiry and 0 media assets.
- The CACE seed and editorial source URL column will only reach production when the Render backend is deliberately deployed. Render's Docker start command applies Alembic migrations before starting FastAPI.

## Remaining functional gaps

1. **Admin activation:** no production administrator exists. Bootstrap the first owner-controlled account through the protected Render shell and enroll TOTP MFA before testing the admin workspace.
2. **Editorial content:** the Newsroom and Intelligence Hub are connected to the configured API, but there are no published records. Articles must be reviewed and entered through an authenticated editor; no sample news is fabricated.
3. **Venture data flow:** public Ecosystem and Projects cards are still authored in the frontend. Admin venture changes are not yet guaranteed to update those public cards automatically.
4. **Page builder fidelity:** the private builder preview shows content and section order; it is not a pixel-identical visual rendering of each public template.
5. **User provisioning:** the current user module supports viewing users and changing access/roles, but does not provide a complete invitation/self-service provisioning workflow.
6. **Contact operations:** inquiries persist, but SMTP is absent and public contact submissions still need abuse/rate-limit review.
7. **Media operations:** uploads remain fail-closed in production. Private persistent object storage, malware scanning/quarantine, retention and access logging are required before enabling them.
8. **Operations:** scheduled backup workflow exists, but no successful off-site backup and isolated restore have been evidenced. Health-monitor issue #20 remains open.
9. **Manual acceptance:** physical phone/tablet visual review, manual keyboard/screen-reader review, Lighthouse/Core Web Vitals, privacy/legal review and independent security assessment remain outstanding.

## Release gates

- [ ] Approve and perform the Render backend deployment that applies migrations 0011 and 0012.
- [ ] Confirm production migration head is `0012_seed_cace_venture`, CACE is present, and source URLs are supported.
- [ ] Bootstrap the first Super Admin through protected host access; enroll MFA and verify role boundaries.
- [ ] Verify `/health`, `/ready`, exact CORS origin, same-origin proxy, cookie/CSRF behavior, login/logout and session expiry.
- [ ] Verify a controlled contact submission and admin inbox triage; configure SMTP only if notifications are required.
- [ ] Configure private persistent media storage and malware scanning before enabling uploads.
- [ ] Configure off-site backups, alerting and a successful isolated restore drill.
- [ ] Close health-monitor issue #20 only after a successful live monitor run.
- [ ] Complete physical-device, manual accessibility, performance, privacy/legal and independent security reviews.

## Explicitly deferred

- A public AI assistant until an approved knowledge corpus, privacy/abuse controls and operating budget exist.
- Hindi UI until reviewed translations are ready.
- Live technology telemetry/maps until licensed reliable data sources exist.
- Production media uploads until storage safeguards are configured.
- Heavy always-on 3D or blocking entry overlays. The site must remain usable without WebGL and optional motion.
