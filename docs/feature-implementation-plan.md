# R-Alpha website feature implementation plan

**Direction:** One coherent R-Alpha identity combining a credible global corporate presence, a technology and venture ecosystem, and an optional immersive innovation experience.

**Design rule:** Minimal luxury is the default. Immersive effects are user-controlled, optional and progressively enhanced. The site must remain complete and usable with motion, WebGL and decorative effects disabled.

## Phase 0 — Release safety and foundations

- Keep the existing Next.js frontend, FastAPI API, Neon PostgreSQL and Vercel/Render deployment. Do not introduce a second backend or duplicate CMS.
- Keep secrets server-side; do not create default administrator credentials or expose owner-only operations.
- Preserve role-based authorization, MFA, CSRF protection, audit records and revision history.
- Keep production media uploads disabled until private durable object storage and malware scanning are configured.
- Require CI, route verification, accessibility checks and a production deployment check for every release.

## Phase 1 — Core experience and mobile quality

- Keep the exact Unicode infinity mark consistent across homepage, navigation and footer.
- Keep the blocking welcome/entry overlay removed; the brand mark itself carries the animation.
- Keep Style and 3D controls fixed to the viewport, reveal on activity and auto-hide after inactivity.
- Place mobile appearance controls in the left thumb-safe corner, clear of the feedback control and safe-area insets.
- Respect reduced-motion and data-saving preferences; use CSS-first effects and load Three.js only where supported.
- Validate 320, 360, 375 and 390 px layouts plus desktop and tablet viewports.

## Phase 2 — Corporate and ecosystem content

- Maintain separate routes for About, Technology, Innovation Labs, Research, Business, Ecosystem, Software, Careers, Updates and Contact.
- Add a clear company overview, principles, venture directory, verified project status, partnership pathway and careers information.
- [x] Add a lightweight client-side search across the public destination directory. Search is not yet a full-text index of editorial body content.
- Keep roadmap and progress statements evidence-based; planned work must never be presented as completed.

## Phase 3 — Private admin workspace

- Complete the existing dashboard with current session identity, MFA status, sign-out and role-filtered module navigation.
- [x] Page and section editing, ordering/visibility, draft/publish/archive and revision restore are implemented. A private content/order preview is available; it is not a pixel-identical public-template preview.
- Finish venture lifecycle editing, editorial publishing, contact triage, user/role management and audit review.
- Add dashboard metrics only from real API data. Do not fabricate analytics or placeholder totals.
- Keep media uploads unavailable in production until storage, malware scanning, retention and access logging pass review.

## Phase 4 — Visitor tools

- Add site-wide search across published pages and editorial entries.
- Add a lightweight multilingual layer (English first, Hindi after editorial review).
- Add a grounded R-Alpha assistant only after an approved knowledge source, privacy notice, abuse limits and operating budget exist.
- Add partnership/career enquiry workflows with clear consent and retention rules.

## Phase 5 — Immersive innovation layer

- Offer optional aurora/ambient background, scroll reveals, parallax and page transitions.
- Keep 3D globe/experiments lazy-loaded and off on small screens, reduced-motion devices and data-saving connections by default.
- Add experimental experiences as isolated, optional routes; never make them block the corporate website.

## Phase 6 — Launch acceptance

- Bootstrap the first owner-controlled administrator through the protected Render environment; enroll MFA immediately.
- Verify production cookie, CSRF, login, logout, session expiry/revocation and every role boundary through the Vercel proxy.
- Verify real contact submission and inbox triage.
- Configure health checks, monitoring, alerting, backups, retention and a successful restore drill.
- Complete keyboard, screen-reader, contrast, physical-device and Core Web Vitals checks.
- Complete privacy, terms, cookie and jurisdiction-specific legal review plus independent security review.

## Explicitly deferred

- Paid hosting upgrades, new domains and new SaaS subscriptions.
- Shopify, Adalo or Carryo as parallel hosts for this codebase.
- A custom AI assistant before approved knowledge and cost controls exist.
- Public uploads before durable private storage and malware scanning.
- Heavy always-on 3D, autoplay media and animation that blocks reading or navigation.

## Current execution checkpoint

- [x] Role-aware admin workspace and session controls implemented.
- [x] Mobile Style/3D control position moved to the left thumb-safe corner.
- [x] Browser test added for mobile control placement and feedback separation.
- [ ] CI and production deployment verification for the latest search and CMS-preview changes.
- [ ] Owner/provider setup and production acceptance gates listed above. The production database currently has no administrator account, no CMS page records and no editorial entries.


## Additional discovery features — 12 December 2026

- [x] Intelligence Hub at `/intelligence`, combining the editorial briefing feed with research, radar and project destinations.
- [x] Technology Radar at `/technology-radar`, with explicit Explore / Evaluate / Build labels and a clear statement that it is an editorial watchlist, not live telemetry.
- [x] Project Explorer at `/projects`, linking to the existing nine venture profiles and their published status labels.
- [x] Opportunities directory at `/opportunities`, routing visitors to existing careers, partnerships and contact workflows without inventing vacancies.
- [x] Add all new destinations to global navigation, footer and site search.
- [x] Add responsive styles using the existing design system and dependencies.
- [x] Remove the literal newline text adjacent to the homepage search icon.
- [ ] Run CI and verify all new routes on the deployed preview and physical mobile devices.

### Deferred by design

- AI assistant: requires an approved knowledge corpus, privacy/abuse controls, provider credentials and a sustainable budget.
- Live global technology map/data: requires licensed, reliable data sources and refresh/attribution rules. The current Technology Radar is explicitly editorial, not live.
- Community accounts/discussions: requires moderation, reporting, privacy and abuse-handling workflows.
- Multilingual publishing: Hindi content requires editorially reviewed translations; do not machine-publish unreviewed legal or technical copy.
- Public digital library: publish only when there are verified documents and usage rights to distribute.
