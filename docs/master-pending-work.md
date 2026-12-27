# R-Alpha Global: Master Pending Work

**Last reconciled:** 27 December 2026 (UTC)  
**Repository:** `rayyan-anwar/r-alpha-global-website`  
**Production:** https://r-alpha-global-website.vercel.app/

## Locked product and design decisions

These are approved baseline decisions. Do not redesign, remove, or replace them without an explicit request:

- Preserve the existing black/midnight and gold cinematic identity, homepage composition, typography system and responsive layouts.
- Preserve the homepage infinity mark/reveal, Universe/globe experience, orbital effects, pointer/touch behavior and accessible CSS fallback.
- Preserve the single three-bar site navigation and its current open/close behavior.
- Preserve the existing Style/appearance and 3D controls and their mobile positioning.
- Keep the feedback action as a normal, permanent child of the global footer. It must not become a fixed/sticky floating viewport dock.
- Keep the Updates journal limited to work that is actually verified.
- Prefer additive, narrowly scoped changes. Re-run desktop, tablet and mobile regression coverage before merging.

## Verified current release

- Main commit: `83d8734d274a24c04e6af93ec589b43fc1196708`.
- Vercel production deployment: `dpl_GEc5iH8MULhQJ5svvNXkVTCry7P1`, state **READY**, deployed from the same main commit.
- Production aliases include https://r-alpha-global-website.vercel.app/.
- GitHub Actions CI run `52076583611` completed **SUCCESS** on the current main SHA. All six jobs passed: Chromium desktop, Chromium mobile, Firefox desktop, WebKit desktop, backend tests/migration verification, and frontend typecheck/production build.
- The feedback CTA is in the actual footer, points to `/contact?topic=Website%20feedback`, and is not fixed or sticky. Regression coverage verifies semantic footer placement and its accessible name.
- Production health incident #107 is closed after two consecutive successful health-monitor runs on 27 December: `52033233638` and `52073307386`. Both health-check jobs passed. Incident #89 was previously closed after its own post-recovery passes.
- Render API service `r-alpha-api` is live on deploy `dep-dcl2qmnavr4c73eaodd0`. The service is on the Free plan, auto-deploy is off, and the provider `healthCheckPath` remains blank. The Render integration can read this setting but does not expose a supported update action for it.
- The source route verifier reports 49 app route files in the current route tree; automated browser coverage exercises responsive layouts, navigation, core destinations and interactions. This is not a claim of manual visual QA on physical devices.

## Completed in source / automated coverage

- Responsive corporate and venture pages, global navigation, search, footer and feedback action.
- Nine venture profiles and the 3D globe/orbit experience, with a non-WebGL fallback and reduced-motion handling.
- Style/appearance controls and 21 appearance themes.
- Motion Lab includes the ten requested interaction previews: button squeeze, loading shimmer, basket fly, sticky book bar, instant form trick, sliding tabs, count-up numbers, scroll reveal, send-to-sent and filling heart. The browser test verifies these previews and an applied motion preset.
- R-Alpha Pulse controls, story carousel and API response tests.
- Admin/CMS source includes page/section editing, editorial workflows, venture management, contact inbox, users/roles, audit logs and media inventory. Production operation is gated separately below.
- Health monitor retries transient connection/5xx failures and opens/updates an incident when checks persistently fail.

## P0 — owner/provider actions still required

These cannot be truthfully completed from a repository commit alone:

1. **Render health-check setting:** set the service health-check path to `/ready` in the Render Dashboard, then verify the provider reports it.
2. **Production administrator:** owner must bootstrap the first Super Admin through protected Render shell using `backend/scripts/bootstrap_admin.py`. Supply unique credentials directly in the protected host environment, never Git or chat.
3. **MFA and security acceptance:** enroll TOTP MFA, securely store recovery codes offline, and test login/logout, CSRF, cookie flags, session expiry/revocation and role boundaries. Review actual secret rotation, CORS/origin allowlist and trusted-proxy settings without exposing secret values.
4. **Contact operations:** perform a controlled live submission and verify it appears in the admin inbox. Add and verify durable abuse/rate limiting. SMTP is not configured; do not claim email delivery.
5. **Media safety:** configure private persistent object storage, access controls, malware scanning/quarantine, retention and access logs before enabling production uploads. Current fail-closed behavior must remain until then.
6. **Backups:** configure the missing GitHub Actions backup secrets and off-site destination, run a real encrypted backup, validate it, configure missed-run alerts, and complete an isolated restore drill. The scheduled workflow intentionally fails when secrets are missing; do not weaken it to produce a misleading green result.
7. **Branch protection:** verify/enable main-branch protection requiring successful CI and pull-request review. The current GitHub integration cannot read the branch-protection endpoint (403), so its live state remains unverified.
8. **Manual release acceptance:** physical desktop/tablet/mobile review, keyboard-only and screen-reader review, focus/contrast assessment, constrained-mobile performance/Core Web Vitals, WebGL fallback and reduced-motion review, privacy/legal review and an independent security assessment.

## P1 — content and product decisions

1. Publish reviewed, genuinely sourced editorial records through the authenticated CMS. Do not fabricate articles or publisher attribution.
2. Create and publish reviewed CMS pages. The public content API was last recorded empty; refresh its state after admin bootstrap.
3. Add approved destination URLs to the nine venture records. The last recorded production API snapshot had `website_url: null` for all nine. Do not invent destinations.
4. Decide whether the user-management module needs a full invitation/provisioning workflow.
5. Decide whether page-builder preview must become pixel-identical to each public page template.
6. Configure SMTP only if email notifications are required.
7. Consider multilingual UI or a public R-Alpha assistant only after editorial review, approved knowledge sources, privacy/abuse controls and an operating budget.

## Aceternity Liquid Glass integration

- Requested package command: `npx shadcn@latest add @aceternity/liquid-glass`.
- It is **not installed**. This repository currently uses a custom CSS design system and does not have a shadcn/Tailwind configuration.
- The existing `LiquidGlassMotion` and SVG refraction treatment are custom effects; they are not the Aceternity component.
- Do not run the add command blindly or introduce Tailwind preflight that resets the current UI. First establish a compatible shadcn registry/configuration and Tailwind v4 setup in an isolated branch, integrate only selected surfaces, then verify that all locked styling and responsive tests remain unchanged. The existing glass treatment stays in place until that work passes.

## Release decision

The public frontend is live and the current main CI matrix is green. The health-monitor incident is resolved. **The full website/CMS is not yet production-launch-approved** while the owner/provider operations, security, backup/restore, content and manual acceptance gates above remain open. Do not mark those gates complete without their corresponding live evidence.
