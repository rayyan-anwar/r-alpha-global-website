# R-Alpha Global Website

Corporate website and CMS foundation for the R-Alpha ecosystem.

**Brand:** Engineering Tomorrow. Creating Possibilities.

## Current deployment status

The public Next.js frontend is deployed to Vercel. The FastAPI backend is deployed on Render and the Neon PostgreSQL production branch is provisioned with the application's migrated schema. The Vercel same-origin API proxy is configured to route browser requests to the Render API.

- Public website: https://r-alpha-global-website.vercel.app
- API service: https://r-alpha-api.onrender.com
- Database: Neon project `r-alpha-website`, production branch
- Latest frontend production commit: `bb06bca949bbb3ffc324de3b8438a74d7d7293af` (Vercel deployment READY).
- GitHub Actions run `48949119442`: all six CI jobs passed, including backend/migrations, frontend lint/typecheck/build, Chromium desktop/mobile, Firefox and WebKit.

**Important:** A live frontend and deployed API do not mean the CMS is fully launch-approved. No administrator account exists in the production database yet. Admin bootstrap, end-to-end authentication/contact verification, operational backups, monitoring, accessibility review and independent security review remain open. Do not describe the website or CMS as fully production-ready until the release gates are completed.

## Founder profiles

- Portfolio: https://rayyan-anwar.github.io/Portfolio/
- GitHub: https://github.com/rayyan-anwar
- LinkedIn: https://www.linkedin.com/in/rayyananwar21/
- Instagram: https://www.instagram.com/rayyananwar03
- X: https://x.com/rayyananwar03
- YouTube: https://www.youtube.com/@rayyananwar03

## Website

- Next.js App Router, TypeScript and Tailwind CSS
- Responsive corporate pages for the R-Alpha ecosystem
- Venture profiles for AIVora, FORTIS, BotForge, Fortisni, COOKSY, VAYRO, R-Trade and R-Alpha Ayurveda
- SEO metadata, sitemap and crawler directives
- Published editorial news and article pages with dynamic sitemap entries
- Exact Unicode infinity brand mark with a subtle animation across the homepage, navigation and footer; no blocking entry overlay
- Lightweight client-side search across the public destination directory
- Contact form and feedback routing to the API when the production proxy is reachable

## Frontend/API connection

The browser uses a same-origin `/api/*` proxy. Vercel production configuration currently includes:

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_API_PROXY_ENABLED=true`
- Server-only `API_PROXY_TARGET=https://r-alpha-api.onrender.com`

Do not expose `API_PROXY_TARGET` as a `NEXT_PUBLIC_*` variable. Backend `ALLOWED_ORIGINS` must contain the exact production site origin. The environment variable name is configured, but its value and the full browser cookie/CSRF relationship still require deployment-level verification.

## Admin access

Once the first administrator is bootstrapped, use:

- Dashboard: `/admin`
- Sign in: `/admin/login`
- Contact enquiries: `/admin/contact-inquiries`

There is currently no production administrator user. Do not attempt sign-in with guessed or default credentials. Bootstrap the first administrator once from the Render service's protected shell/environment using `backend/scripts/bootstrap_admin.py`. Supply a unique email and strong password through the host's protected environment only. Never put credentials in GitHub, frontend environment variables, screenshots or chat. Enroll MFA immediately and store recovery codes securely.

## Backend and database

- FastAPI and PostgreSQL
- SQLAlchemy models and Alembic migrations
- Argon2 password hashing, TOTP MFA with encrypted secrets and one-time recovery codes, and short-lived signed admin sessions
- HttpOnly cookie-based browser sessions with signed CSRF token checks on unsafe cookie-authenticated requests
- Atomic PostgreSQL login throttling (five attempts per 15-minute IP/account window)
- Role-protected venture, page, section, user, editorial content, contact inquiry and audit APIs
- Page revision snapshots and restore workflow
- Docker Compose for local development

The deployed Render service is `r-alpha-api`. Its required environment-variable names are present, including `APP_ENV`, `DATABASE_URL`, `JWT_SECRET_KEY`, `MFA_ENCRYPTION_KEY`, `ALLOWED_ORIGINS`, `SESSION_COOKIE_SECURE` and `SESSION_COOKIE_SAMESITE`. Secret values are intentionally not exposed in this repository or this status note.

See [backend/README.md](backend/README.md), [deployment readiness](docs/deployment-readiness.md), [security audit](docs/production-security-audit.md), [CMS scope](docs/admin-cms-scope.md), [website roadmap](docs/website-roadmap.md), [master pending work](docs/master-pending-work.md) and the [feature implementation plan](docs/feature-implementation-plan.md).

## Contact and notifications

The contact API is designed to save inquiries to PostgreSQL before attempting optional SMTP notification. SMTP credentials are not configured, so email notification is unavailable. Verify a real browser submission and admin inbox access after the administrator is created. The form must never show success when the API has not accepted the message.

## Local development

1. Install Node.js 20 or later.
2. Install dependencies with `npm install` (this repository currently has no committed npm lockfile).
3. Create a local `.env.local` and set `NEXT_PUBLIC_SITE_URL`; configure the API proxy only when using a local backend.
4. Run `npm run dev`.
5. Run `npm run lint`, `npm run verify:routes` and `npm run build` before proposing changes.

## Remaining production gates

- Bootstrap the first production administrator and enroll MFA.
- Verify `/health` and `/ready` from the public API host and configure the host health check.
- Verify exact CORS origin, Secure/SameSite cookie behavior, CSRF rejection, logout, session expiry and revocation through the Vercel same-origin proxy.
- Verify contact submission, stored inquiry visibility and status updates. Configure SMTP only if email notifications are required.
- Configure private persistent object storage and malware scanning before enabling media uploads.
- Configure automated backups, retention, off-site copy, alerting and a successful isolated restore drill.
- Configure uptime/error/security monitoring, trusted-proxy handling and incident response.
- Complete manual keyboard/screen-reader/contrast review, physical-device QA, performance checks, privacy/legal review and independent security review.

## CI and release tracking

GitHub Actions runs frontend typechecking/build, backend tests/migration verification and cross-browser smoke/accessibility checks. A successful CI run is evidence for that exact commit only; it does not prove production acceptance.

Use [the master pending-work and release gate](docs/master-pending-work.md) for the current verified status and remaining work.
