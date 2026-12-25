# R-Alpha website feature implementation plan

**Direction:** One coherent R-Alpha identity combining a credible global corporate presence, a technology and venture ecosystem, and an optional immersive innovation experience.

**Design rule:** Minimal luxury is the default. Immersive effects are user-controlled, optional and progressively enhanced. The site must remain complete and usable with motion and WebGL disabled.

## Phase 0 — Release safety and foundations

- [x] Keep the existing Next.js frontend, FastAPI API, Neon PostgreSQL and Vercel/Render deployment; no duplicate backend.
- [x] Keep secrets server-side; do not create default administrator credentials.
- [x] Implement role-based authorization, MFA, CSRF protection, audit records and revision history in source.
- [x] Keep production media uploads disabled until private durable object storage and malware scanning are configured.
- [x] Require CI, route verification, accessibility checks and a production deployment check for each release.

## Phase 1 — Core experience and mobile quality

- [x] Keep the exact Unicode infinity mark consistent across homepage, navigation and footer.
- [x] Keep the blocking welcome/entry overlay removed; the brand mark itself carries the animation.
- [x] Keep Style and 3D controls fixed to the viewport, reveal on activity and auto-hide after inactivity.
- [x] Place mobile appearance controls in the left thumb-safe corner, clear of the feedback control and safe-area insets.
- [x] Correct custom cursor initialization/visibility and make natural scrolling the default.
- [x] Respect reduced-motion and data-saving preferences; load Three.js progressively and keep core navigation usable without WebGL.
- [x] Validate 320, 360, 375 and 390 px layouts in automated browser checks.

## Phase 2 — Corporate and ecosystem content

- [x] Maintain separate routes for About, Technology, Innovation Labs, Research, Business, Ecosystem, Software, Careers, Updates and Contact.
- [x] Add the nine public venture profiles: AIVora, FORTIS, CACE, BotForge, Fortisni, COOKSY, VAYRO, R-Trade and R-Alpha Ayurveda.
- [x] Add the Project Explorer and Opportunities directory without inventing vacancies or capabilities.
- [x] Add a lightweight client-side search across public destinations and API-published content.
- [x] Keep roadmap and progress statements evidence-based; planned work must never be presented as completed.
- [ ] Connect public Ecosystem/Projects cards to admin-managed venture records. The venture directory already merges API-managed records with frontend fallback content; the Project Explorer still uses frontend-authored data.

## Phase 3 — Private admin workspace

- [x] Complete the dashboard with session identity, MFA status, sign-out and role-filtered module navigation.
- [x] Implement page/section editing, ordering/visibility, draft/publish/archive and revision restore.
- [x] Implement editorial draft/edit/publish/archive/scheduling/revision workflow.
- [x] Implement venture manager, contact triage, user/role management and audit review.
- [x] Add a private content/order preview. It is not a pixel-identical rendering of the public template.
- [ ] Bootstrap the first production Super Admin, enroll MFA and test every role through the live proxy.
- [ ] Add a complete user invitation/provisioning workflow if account creation must be managed through the UI.
- [ ] Create real CMS pages and editorial entries; production currently has zero records of either type.
- [ ] Keep media uploads unavailable in production until storage, malware scanning, retention and access logging pass review.

## Phase 4 — Visitor tools

- [x] Connect News, Technology News, Intelligence Hub and sitemap server-side requests to the configured `API_PROXY_TARGET`.
- [x] Keep source URL support mandatory in the current editorial model.
- [ ] Add reviewed technical-news entries through an authenticated editor; production currently has zero published entries.
- [ ] Add a lightweight multilingual layer (English first, Hindi only after editorial review).
- [ ] Add a grounded R-Alpha assistant only after an approved knowledge source, privacy notice, abuse limits and operating budget exist.
- [ ] Review abuse/rate-limit protection for public contact submissions.

## Phase 5 — Immersive innovation layer

- [x] Keep the central 3D globe with nine actual R-Alpha ventures on separate tilted orbits.
- [x] Add drag-to-rotate, wheel zoom, hover labels, click-to-open detail panel and keyboard-accessible venture directory.
- [x] Keep the orbital experience optional and progressively enhanced; mobile uses a reduced scale and reduced-motion/data-saving preferences can disable WebGL.
- [x] Offer user-controlled ambient effects, motion presets, parallax and globe styles.
- [ ] Complete physical-device visual QA and performance profiling before further increasing scene complexity.

## Phase 6 — Launch acceptance

- [ ] Deliberately deploy the current Render backend source. Render auto-deploy is disabled.
- [ ] Apply migrations 0011 and 0012; verify editorial source URL support and the CACE venture row in production.
- [ ] Bootstrap the first owner-controlled administrator through the protected Render environment; enroll MFA immediately.
- [ ] Verify production cookie, CSRF, login, logout, session expiry/revocation and every role boundary through the Vercel proxy.
- [ ] Verify real contact submission and inbox triage.
- [ ] Configure health checks, monitoring, alerting, backups, retention and a successful restore drill.
- [ ] Complete keyboard, screen-reader, contrast, physical-device and Core Web Vitals checks.
- [ ] Complete privacy, terms, cookie and jurisdiction-specific legal review plus independent security review.

## Explicitly deferred

- Paid hosting upgrades, new domains and new SaaS subscriptions.
- Shopify, Adalo or Carryo as parallel hosts for this codebase.
- A custom AI assistant before approved knowledge and cost controls exist.
- Public uploads before durable private storage and malware scanning.
- Heavy always-on 3D, autoplay media and animation that blocks reading or navigation.
- Live global technology telemetry until licensed and reliable data sources exist.

## Current execution checkpoint — 13 December 2026

- [x] Cursor and natural-scroll correction merged and deployed.
- [x] Server-side newsroom API resolution merged and deployed.
- [x] Nine-venture orbital experience merged; Vercel production deployment reached READY.
- [x] CACE seed migration merged to source; production application awaits deliberate Render deployment.
- [ ] Production admin bootstrap, database migration, content population and operational acceptance remain owner/provider gates.
