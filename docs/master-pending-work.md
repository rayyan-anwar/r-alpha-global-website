# R-Alpha Website — Master Pending Work & Release Gate

**Last reconciled:** 13 December 2026.

## Current code and hosting state

- Repository: `rayyan-anwar/r-alpha-global-website`, branch `main`.
- Public website: https://r-alpha-global-website.vercel.app
- Latest production frontend commit: `dff04fa1cc434fdb96d97f734e319b8cc757a882`.
- Vercel deployment: `dpl_EkmEneBp526uSArX7NjRDrRZm869`, state `READY`.
- PR #42's full CI matrix passed before merge. The post-merge main workflow run `49083834597` passed all six jobs after the 21-theme release.
- Render API: https://r-alpha-api.onrender.com, service `srv-dca42tjrjlhs738o9lv0`; latest observed live backend commit `973fbbd`; auto-deploy disabled; provider health-check path blank.
- Neon project: `r-alpha-website`, production branch `br-round-silence-bizw74f0`.
- Production database migration head: `0010_content_scheduling`.
- Current source migration head: `0012_seed_cace_venture`. Migrations `0011_editorial_source_url` and `0012_seed_cace_venture` are merged but not applied to production because Render auto-deploy is disabled.

## Implemented in source and live frontend

- [x] Corporate, technology, research and venture ecosystem pages.
- [x] Nine public venture profiles: AIVora, FORTIS, CACE, BotForge, Fortisni, COOKSY, VAYRO, R-Trade and R-Alpha Ayurveda.
- [x] Central 3D globe with nine venture orbits, separate tilted orbital planes and continuous movement.
- [x] Drag-to-rotate, wheel zoom, hover labels, click-to-open venture detail panel and accessible venture directory.
- [x] Exact Unicode `♾️` brand mark across homepage, navigation and footer; blocking entry overlay removed.
- [x] Twenty-one appearance themes, including the premium Nebula palette, font choices, custom RGB/gradient controls, glass treatments and high-contrast default.
- [x] User-selectable cursor styles, motion presets and interaction effects; reduced-motion and data-saving preferences respected.
- [x] Viewport-fixed Style/3D controls with activity-based auto-hide and mobile placement checks.
- [x] Cursor visibility correction and natural scrolling as the default.
- [x] Device Health dashboard at `/device-health`, with automatic 30-second refresh.
- [x] Site search, SEO metadata, sitemap and crawler directives.
- [x] News, Technology News and Intelligence Hub server-side requests now use the configured server-only `API_PROXY_TARGET`.
- [x] Updates journal is limited to verified changes.

## Implemented in source; production setup/content still pending

- [x] Private admin login, role-aware workspace, session identity, MFA status and sign-out.
- [x] Admin pages/sections, ordering/visibility, page revisions and restore.
- [x] Editorial draft/edit/publish/archive/schedule/revision workflow.
- [x] Venture manager, contact inbox, user/role manager and audit logs.
- [x] Media inventory; production uploads fail closed until secure persistent storage and scanning are configured.
- [x] CACE seed migration added to source (PR #44); it is not applied to the live database yet.
- [ ] First production Super Admin bootstrap and live MFA/authentication acceptance.
- [ ] Actual CMS page and editorial records; production currently has zero of each.
- [ ] The page-builder preview is content/order preview, not pixel-identical public-template rendering.
- [ ] Public Ecosystem/Projects cards are still frontend-authored; admin venture edits are not yet guaranteed to update public cards automatically.
- [ ] User management has role/access changes but no complete invitation/self-service provisioning flow.

## Production database snapshot

Read-only query against the Neon production branch on 13 December 2026:

- Seven configured role definitions.
- Eight venture rows (CACE is missing until migrations 0011/0012 are applied; 0012 seeds it idempotently).
- Zero user accounts, so no production administrator exists.
- Zero CMS page records and zero editorial entries.
- One stored contact inquiry.
- Zero media assets.

Do not create default credentials or invent an admin account. The first administrator must be created by the owner through the protected Render shell using `backend/scripts/bootstrap_admin.py`.

## Owner/provider actions still required

1. **Approve and trigger the Render backend deployment** after reviewing the merged source. The Docker start command runs `alembic upgrade head` before FastAPI starts; this applies migrations 0011 and 0012. Verify the live migration head and CACE row afterward.
2. Bootstrap the first owner-controlled administrator via Render protected shell. Use a unique email/password, enroll TOTP MFA immediately and store recovery codes offline.
3. Review production JWT/MFA encryption keys, exact `ALLOWED_ORIGINS`, secure cookie and SameSite settings in Render. Never disclose secret values.
4. Set Render health-check path to `/ready` after confirming live readiness. The current service setting is blank.
5. Verify `/health`, `/ready`, the Vercel same-origin API proxy, login/logout, CSRF, MFA, expiry/revocation and role boundaries through an authenticated browser session.
6. Verify a controlled contact submission is stored and visible in the admin inbox. SMTP is not configured, so email notifications are unavailable.
7. Keep production media uploads disabled until private persistent object storage, malware scanning/quarantine, retention and access logging are configured.
8. Configure automated backups, off-site retention, alerts and complete an isolated restore drill. Existing scheduled workflow has not evidenced a successful off-site backup/restore.
9. Configure uptime/error/security monitoring, trusted-proxy review and incident response. Health-monitor issue #20 remains open.
10. Complete physical-device visual QA, manual keyboard/screen-reader/contrast checks, Core Web Vitals, privacy/legal review and independent security assessment.

## Features intentionally gated or deferred

- AI assistant: requires approved R-Alpha knowledge sources, privacy/abuse controls and funded provider/API configuration.
- Hindi UI: add only with reviewed translations.
- Live global technology map/data: requires licensed, reliable data sources and refresh cadence.
- Production media upload: disabled pending storage and scanning controls.
- SMTP alerts, paid hosting upgrades, paid SaaS and new domains: not configured or authorized.
- Heavy always-on 3D and blocking entry overlays: not part of the lightweight default experience.

## Release decision

The public frontend is live and the immersive venture-orbit experience is deployed. The CMS and backend are **not fully production-ready** until migrations are applied, the owner administrator is bootstrapped, live authentication/contact workflows are tested, and backups, monitoring, accessibility, legal and security acceptance gates are evidenced.
