# R-Alpha Global Website

Corporate website, venture ecosystem and private CMS foundation for R-Alpha Global.

**Brand:** Engineering Tomorrow. Creating Possibilities.

## Current production snapshot — 30 December 2026

- Public website: https://r-alpha-global-website.vercel.app
- API: https://r-alpha-api.onrender.com
- Latest main commit: `f559d9e893a88a093c5a2b5741e60f3d2e2071f2`
- Vercel production deployment: `dpl_9Peah4PfpEma4EUnGaScsguP7Xz2` — **READY**
- Render API deployment: `dep-dcq6kq3l550s73ant6qg` — **LIVE**, deployed from the same main commit
- Database: Neon PostgreSQL, migration head `0012_seed_cace_venture`
- Latest backend rollout installed the current FastAPI, SQLAlchemy, Psycopg and Alembic constraints. Render logs show successful HTTP 200 responses from `/api/content` and `/api/ventures`; no application error-level logs were found during the rollout window.
- The main branch is currently **not protected** (`protected=false`; no repository rulesets were found).
- The backend service still has auto-deploy disabled and its Render provider health-check path is blank.

The public frontend and API are live. The full CMS and platform are **not launch-approved**: the production database has zero administrator accounts, zero CMS pages and zero editorial entries. All nine venture rows currently have a blank `website_url`. The latest scheduled database-backup run failed because the required GitHub/AWS secrets are not configured.

See [master pending work](docs/master-pending-work.md), [deployment readiness](docs/deployment-readiness.md), and [admin/CMS scope](docs/admin-cms-scope.md).

## Website experience

- Next.js App Router, TypeScript and a custom CSS design system; Three.js is progressively loaded for the immersive experience.
- Responsive corporate pages and nine database-backed venture records: AIVora, FORTIS, CACE, BotForge, Fortisni, COOKSY, VAYRO, R-Trade and R-Alpha Ayurveda.
- Interactive 3D globe with venture orbits, drag-to-rotate, zoom, hover labels, detail panels and an accessible directory.
- Style Studio contains nine numbered sections and 23 theme choices, including explicit Light and Dark modes.
- One three-bar site navigation. Style Studio shortcuts stay inside the Style Studio panel, not the site menu.
- Cursor/touch effects, motion presets, reduced-motion handling, high-contrast support and responsive fallbacks.
- R-Alpha Pulse, search, SEO metadata, sitemap and crawler directives.
- Official venture website URLs are validated as HTTP/HTTPS and safely rendered on public profiles when an administrator supplies an approved URL. The production values are currently blank; no destination has been invented.

## Admin and CMS

The source includes role-aware admin workflows for:

- Page and section editing, ordering, visibility, draft/publish/archive and revision restore.
- Editorial draft/edit/publish/archive/scheduling/revision workflows.
- Venture management, contact inbox, user/role management and audit logs.
- Media inventory and protected file retrieval.

**Production admin is not initialized.** A read-only production query on 30 December confirmed zero user accounts, zero CMS pages and zero editorial entries. Bootstrap the first owner-controlled administrator through the protected Render shell using `backend/scripts/bootstrap_admin.py`, enroll TOTP MFA immediately, and store recovery codes securely offline. Never place credentials in Git, frontend variables or chat.

Production media uploads must remain fail-closed until private persistent object storage, malware scanning/quarantine, retention and access logging are configured. SMTP delivery is not verified as configured; do not claim email notifications are operational.

## Frontend/API connection

Browser requests use the same-origin `/api/*` proxy. Vercel production uses the server-only `API_PROXY_TARGET=https://r-alpha-api.onrender.com`. Do not expose this value through a `NEXT_PUBLIC_*` variable. Shared server-side requests use `src/lib/server-api.ts`.

## Backend and database

- FastAPI, SQLAlchemy and PostgreSQL.
- Alembic migration head: `0012_seed_cace_venture`.
- Argon2 password hashing, TOTP MFA with encrypted secrets and recovery codes, short-lived signed admin sessions.
- HttpOnly cookie sessions, CSRF checks, role-protected APIs and audit events.
- Atomic PostgreSQL login throttling.
- Page revision snapshots and restore workflow.
- Docker Compose for local development.

## Local development

1. Install Node.js 22 and run `npm ci`.
2. Create `.env.local`; set `NEXT_PUBLIC_SITE_URL`. Configure the same-origin API proxy only when required.
3. Start the frontend with `npm run dev`.
4. For backend development, follow [backend/README.md](backend/README.md), configure `backend/.env`, start PostgreSQL and run `alembic upgrade head`.
5. Before proposing changes, run `npm run lint`, `npm run verify:routes`, `npx tsc --noEmit`, `npm run build` and backend tests.

## Release gates still open

1. Set the Render provider health-check path to `/ready` and verify live `/health` and `/ready`.
2. Bootstrap the first Super Admin, enroll MFA and test login/logout, CSRF, cookie flags, session expiry/revocation and role boundaries.
3. Enable main-branch protection requiring PR review and successful CI checks.
4. Configure the missing backup secrets and off-site destination, run an encrypted backup, validate it and complete an isolated restore drill.
5. Add reviewed CMS pages and genuinely sourced editorial entries; do not fabricate content or attribution.
6. Add approved website destinations to the nine venture records; do not invent URLs.
7. Verify contact submission and inbox triage; configure SMTP only if email notifications are required.
8. Configure private persistent media storage and malware scanning before enabling uploads.
9. Complete physical-device, accessibility, Core Web Vitals, privacy/legal and independent security acceptance.

The public frontend and API are live, but do not call the CMS or full platform production-ready until these gates have live evidence.
