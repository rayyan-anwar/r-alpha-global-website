# R-Alpha Global: Master Pending Work

**Last reconciled:** 26 December 2026 (UTC)

## Production state

- Public website: https://r-alpha-global-website.vercel.app/
- Latest observed Vercel production deployment: READY on main commit `66587b4af74a4eaf1d4826bd7839d611f5dd53f8`; production homepage and Contact route returned HTTP 200.
- PR #105 is merged into main. Its viewport-pinned Feedback dock is included in the deployed main history. The dock is portalled to `document.body`, stays fixed while scrolling, and preserves separation from the appearance controls.
- PR #105 main-push CI run #1319 (ID `51819524669`) passed all six jobs: frontend lint/typecheck/build, backend tests/migration verification, Chromium desktop/mobile, Firefox and WebKit. The later docs-only main run #1320 also passed.
- Production API proxy: `/api/ventures` returned HTTP 200 with 9 records. All 9 records currently have `website_url: null`.
- Public CMS endpoint `/api/content?limit=100` returned HTTP 200 with an empty array. There are no published editorial records.
- Health incident #89 is **closed** after two independent scheduled post-fix passes:
  - Run #54, ID `51887139564`, 26 Dec 02:57 UTC: all six monitored endpoints returned HTTP 200.
  - Run #55, ID `51930948269`, 26 Dec 09:53 UTC: all six monitored endpoints returned HTTP 200. Database-backed readiness recovered on attempt 3/10 after Render cold start.
- Render service `r-alpha-api` is live on the Free plan. Its provider `healthCheckPath` is still blank; set it to `/ready` in the Render Dashboard. The connected Render tools do not expose this service-settings update.
- Render request logs on 26 Dec show successful `/ready`, `/health`, `/api/ventures` and content requests. This is request-level evidence, not a substitute for owner security acceptance.

## Recently completed

- Homepage destination marks animate; infinity hover/focus/touch state stays inside each card; reduced-motion behavior is respected.
- One three-bar navigation menu is used for page navigation. Existing homepage theme, layout and universe animation remain preserved.
- Feedback dock is portal-rendered and viewport-pinned; desktop/mobile placement remains clear of the appearance controls.
- Ventures and Project Explorer use the shared admin-managed venture data source with conservative fallback copy.
- Health monitor retries transient 5xx/transport failures, validates shell syntax and passed two independent scheduled runs after the latest fix.
- PR #103 dependency refresh and PR #105 changes are merged; main CI passed across frontend, backend and four browser projects.

## P0 — Owner/provider production operations

1. Set Render `healthCheckPath` to `/ready` in the provider dashboard.
2. Bootstrap the first production Super Admin through the protected Render shell using the repository bootstrap script. No default credentials should be created.
3. Enroll and verify TOTP MFA for the Super Admin; verify role boundaries.
4. Review actual production secrets and rotation, Secure/SameSite cookie settings, CSRF, CORS/origin allowlist, trusted proxy and session expiry/revocation. Secret values must not be pasted into chat or committed.
5. Complete a controlled contact-form submission and confirm the saved inquiry is visible in the admin inbox.
6. Implement and verify robust contact abuse/rate limiting. The current contact route has a honeypot, but no durable public-submission rate limit has been evidenced.
7. Configure private durable object storage, upload access controls, malware quarantine/scanning, retention and access logs before enabling uploads.
8. Configure off-site database backups, encryption, retention, missed-run alerting and a successful isolated restore drill. Scheduled backup workflow runs currently fail visibly because the required repository secrets are absent; no verified off-site dump or restore exists.

## P1 — CMS, content and product operations

1. Publish reviewed, genuinely sourced technical-news/editorial records through the authenticated CMS.
2. Create and publish reviewed CMS pages. The public content endpoint is currently empty.
3. Add approved destination URLs for the 9 venture records. All current `website_url` fields are null; do not invent destinations.
4. Decide whether a complete user invitation/provisioning workflow is required.
5. Improve the private page-builder preview only if pixel-identical public-template preview is a launch requirement.
6. Configure SMTP only if email notifications are in scope. Current contact notifications are not verified as delivered; do not claim an email was sent.
7. Consider multilingual support and a grounded R-Alpha assistant only after editorial review, approved knowledge sources, privacy/abuse controls and operating budget are in place.

## UI request — Aceternity Liquid Glass

- Requested component: `npx shadcn@latest add @aceternity/liquid-glass`.
- Not installed yet. Repository currently has no `components.json`, no Tailwind config and uses a custom CSS design system. React 19 and Next.js 15 are present.
- Official Aceternity installation requires shadcn initialization, the `@aceternity` registry entry and Tailwind CSS v4 compatibility. Do not run the component add command against the current repository without first setting up and validating those prerequisites; Tailwind preflight must not unexpectedly reset the existing design.
- Existing `LiquidGlassMotion` and SVG refraction filter are custom effects, not the Aceternity component. Keep the existing effect until the official component is installed, integrated and regression-tested.
- Integration target after setup: navigation drawer/header, selected destination/venture cards, selected panels and feedback/appearance controls. Do not apply heavy glass indiscriminately to every surface.

## Final acceptance

- Manual visual QA on physical desktop, tablet/iPad and mobile devices.
- Keyboard-only navigation, screen-reader labels, visible focus and WCAG contrast review.
- Core Web Vitals and constrained-mobile performance review.
- Verify WebGL fallback and reduced-motion behavior on physical devices.
- Test public links, navigation, CTAs, contact flow and interactive controls.
- Complete privacy/legal review and independent security assessment.

## Current release decision

The public frontend is live and the feedback viewport-pinning fix is deployed. The latest two scheduled health-monitor passes succeeded and incident #89 is closed. The site is **not fully production-ready** while Super Admin/MFA bootstrap, provider health-check configuration, contact abuse controls, private media storage, backup/restore, CMS content, approved venture links and final acceptance remain incomplete. The Aceternity Liquid Glass component is also still pending a compatible shadcn/Tailwind setup and verified installation.
