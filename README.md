# R-Alpha Global Website

Corporate website, venture ecosystem and private CMS foundation for R-Alpha Global.

**Brand:** Engineering Tomorrow. Creating Possibilities.

## Current release

- Public website: https://r-alpha-global-website.vercel.app
- API: https://r-alpha-api.onrender.com
- Frontend hosting: Vercel
- Backend hosting: Render
- Database: Neon PostgreSQL
- Latest frontend code commit previously browser-verified: `87180b7847725dec8cfce3dfea40ec7ad96cbd63` (Style Studio interaction fixes)
- Latest production Vercel deployment: `dpl_CaTZFyFZFSDJ3Axep5ctiWwyWadU` (`READY`), including the latest release-gate documentation commit `93faebcb7cb2adbdd35a2fda2e22c74d61a80d56`
- Latest backend Render deployment: `dep-dcl2qmnavr4c73eaodd0`, live from main commit `62a90369690ee3e00032f8d8b6e94f7f43123ee8`.

The public frontend and backend are live. Hourly health-monitor run #39 initially recorded 502 responses before the backend redeploy. Its post-deploy rerun completed successfully at 07:59 UTC on 22 December: homepage, ecosystem, contact and AIVora routes, direct database-backed `/ready`, and direct `/health` all returned HTTP 200. The same-origin `/api/ventures` endpoint also returned HTTP 200 with venture records. Incident [#89](https://github.com/rayyan-anwar/r-alpha-global-website/issues/89) remains open pending one additional independent scheduled health-monitor pass. The backend/CMS is **not yet launch-approved**: the live database was last recorded at migration `0012_seed_cace_venture`; no production administrator has been created, and the last recorded production snapshot had no CMS pages or editorial records.

See the [full feature and production audit](docs/feature-audit-2026-12-13.md) and [master pending work](docs/master-pending-work.md) before making release claims.

## Website experience

- Next.js App Router, TypeScript and a custom CSS design system; Three.js is loaded progressively for the immersive experience.
- Responsive corporate pages for About, Technology, Innovation Labs, Research, Business, Ecosystem, Software, Careers, Updates, Contact and more.
- Nine public venture profiles: AIVora, FORTIS, CACE, BotForge, Fortisni, COOKSY, VAYRO, R-Trade and R-Alpha Ayurveda.
- Interactive 3D globe with nine venture orbits, drag-to-rotate, wheel zoom, hover labels, venture detail panel and an accessible venture directory.
- Twenty-one appearance themes, including the premium Nebula palette, font choices, custom RGB/gradient controls, glass treatments, high-contrast default, cursor styles and optional motion/effects.
- Natural document scrolling is the default. Reduced-motion and data-saving preferences are respected.
- Dedicated Device Health dashboard at `/device-health`, with automatic refresh every 30 seconds.
- Lightweight site search, SEO metadata, sitemap and crawler directives.
- Technical Newsroom and Intelligence Hub use the configured server-side API target. The production database currently has no published editorial entries, so real reviewed content still needs to be added.
- The exact Unicode infinity mark appears across the homepage, navigation and footer; there is no blocking welcome overlay.

## Admin and CMS

The source includes a private role-aware admin workspace with:

- Page and section editing, ordering, visibility, draft/publish/archive and revision restore.
- Editorial draft/edit/publish/archive/scheduling/revision workflows.
- Venture management, contact inbox, user/role management and audit logs.
- Media inventory. Production uploads intentionally fail closed until private persistent storage and malware scanning are configured.
- A private builder preview for content and section order. It is not yet a pixel-identical visual rendering of each public page template.

**Production admin is not initialized.** The last verified database snapshot (14 December) had zero user accounts and zero CMS page records; refresh this snapshot after owner bootstrap. Bootstrap the first owner-controlled administrator through the protected Render shell using `backend/scripts/bootstrap_admin.py`, enroll TOTP MFA immediately, and never put credentials in Git, frontend variables or chat. The current user module does not yet provide a complete invitation/self-service account provisioning workflow.

## Frontend/API connection

Browser requests use the same-origin `/api/*` proxy. Vercel production configuration includes:

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_API_PROXY_ENABLED=true`
- Server-only `API_PROXY_TARGET=https://r-alpha-api.onrender.com`

Do not expose `API_PROXY_TARGET` through a `NEXT_PUBLIC_*` variable. Server-rendered News, Technology News, Intelligence Hub and sitemap requests use the shared server-only resolver in `src/lib/server-api.ts`.

## Backend and database

- FastAPI, SQLAlchemy and PostgreSQL.
- Alembic migrations; current source head is `0012_seed_cace_venture`.
- Argon2 password hashing, TOTP MFA with encrypted secrets and recovery codes, short-lived signed admin sessions.
- HttpOnly cookie-based browser sessions, signed CSRF token checks, role-protected APIs and audit events.
- Atomic PostgreSQL login throttling.
- Page revision snapshots and restore workflow.
- Docker Compose for local development.

A read-only production database query on 14 December confirmed migration head `0012_seed_cace_venture`, seven role definitions, nine venture rows (including CACE), zero user accounts, zero CMS pages, zero editorial entries, one contact inquiry and zero media assets. This is a dated snapshot, not a claim about current counts. The `content_entries.source_url` column is present. Render auto-deploy remains disabled; the provider health-check path is blank and should be set to `/ready` after live readiness verification.

## Contact, notifications and media

The contact API saves inquiries to PostgreSQL before optional SMTP notification. SMTP credentials are not configured, so email notification is unavailable. One contact inquiry is currently stored in production. Public contact submissions still require abuse/rate-limit review.

Production media uploads remain disabled until private persistent object storage, malware scanning/quarantine, retention and access logging are configured.

## Local development

1. Install Node.js 22 (or the supported current LTS).
2. Install frontend dependencies with `npm ci`.
3. Create `.env.local`; set `NEXT_PUBLIC_SITE_URL`. Set `NEXT_PUBLIC_API_PROXY_ENABLED` and server-only `API_PROXY_TARGET` only when using the API proxy.
4. Start the frontend with `npm run dev`.
5. For backend development, follow [backend/README.md](backend/README.md), configure `backend/.env`, start PostgreSQL and run `alembic upgrade head`.
6. Before proposing changes, run `npm run lint`, `npm run verify:routes`, `npx tsc --noEmit`, `npm run build` and backend tests.

## Release gates still open

- Obtain one additional independent scheduled health-monitor pass after the successful post-deploy rerun; then close incident #89 if it passes. Configure Render's provider health-check path to `/ready` in the Dashboard.
- Bootstrap the first Super Admin and enroll MFA.
- Verify live health/readiness, CORS, cookies, CSRF, login/logout, session expiry and role permissions through the Vercel proxy.
- Verify contact submission and inbox triage; configure SMTP only if notifications are required.
- Configure private persistent media storage and malware scanning before enabling uploads.
- Configure off-site backups, alerting and a successful isolated restore drill.
- Verify sustained `/health` and `/ready` availability and incident alert delivery before closing issue #89.
- Complete physical-device QA, manual accessibility review, Core Web Vitals, privacy/legal review and independent security assessment.

The website is live, but do not call the CMS or full platform fully production-ready until these gates are evidenced.


## Dependency maintenance

Nine dependency update PRs remain open (#16 and #90–#97). Their heads currently report non-mergeable, and the available status checks are not the full frontend/backend/browser release matrix. Do not merge until each update is reconciled against current `main`, lockfiles are regenerated where required, and full CI passes.
