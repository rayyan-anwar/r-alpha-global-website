# R-Alpha Global Website

Corporate website and CMS foundation for the R-Alpha ecosystem.

**Brand:** Engineering Tomorrow. Creating Possibilities.

## Project status

This repository contains the public-facing Next.js website, a FastAPI/PostgreSQL backend foundation, role-protected CMS APIs, page revision history, audit logging, and CI checks. It is an active development project, not a production deployment. Venture stages shown on the site must be treated as planning or development states, not claims of incorporated subsidiaries or launched services.

## Website

- Next.js App Router, TypeScript and Tailwind CSS
- Responsive corporate pages for the R-Alpha ecosystem
- Venture profiles for AIVora, FORTIS, BotForge, Fortisni, COOKSY, VAYRO, R-Trade and R-Alpha Ayurveda
- SEO metadata, sitemap and crawler directives
- Contact form connected to the API when configured
- Published editorial news and article pages with dynamic sitemap entries

## Backend

- FastAPI and PostgreSQL
- SQLAlchemy models and Alembic migrations
- Argon2 password hashing, TOTP MFA with encrypted secrets and one-time recovery codes, and short-lived signed admin sessions
- HttpOnly cookie-based browser sessions with signed CSRF token checks on unsafe cookie-authenticated requests
- Atomic PostgreSQL login throttling (five attempts per 15-minute IP/account window)
- Role-protected venture, page, section, user, editorial content, contact inquiry and audit APIs
- Page revision snapshots and restore workflow
- Docker Compose for local development

See [backend/README.md](backend/README.md), [deployment readiness](docs/deployment-readiness.md), [security audit](docs/production-security-audit.md), [CMS scope](docs/admin-cms-scope.md) and [website roadmap](docs/website-roadmap.md).

## Local frontend development

1. Install Node.js 20 or later.
2. Install dependencies with `npm install` (this repository currently has no committed npm lockfile).
3. Create a local `.env.local` and set `NEXT_PUBLIC_SITE_URL` and, when using the API, `NEXT_PUBLIC_API_BASE_URL`.
4. Run `npm run dev`.
5. Run `npm run lint` and `npm run build` before proposing changes.

## Security status

The admin UI uses an HttpOnly cookie session, in-memory CSRF request token and API-backed user directory, contact inbox, audit viewer, page builder, publishing, venture lifecycle management and editorial publishing. Media uploads and several advanced CMS workflows remain previews. Cookie/CSRF behavior still needs staging verification against the actual HTTPS frontend/API topology. Monitoring, backup restoration drills, trusted-proxy configuration and independent security review remain deployment gates. Login throttling is PostgreSQL-backed and is not a distributed Redis limiter. Do not expose the CMS as production-ready. Never commit real secrets or administrator credentials.

## CI

GitHub Actions runs frontend typechecking/build and backend tests/migration verification on pushes and pull requests. A successful CI run is evidence for that exact commit only; it does not mean the site is deployed or production-ready.
