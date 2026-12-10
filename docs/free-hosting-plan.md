# Zero-budget hosting plan and current deployment

## Current provider decisions

The website now uses the following deployed architecture:

1. **Frontend:** Vercel, free HTTPS subdomain.
2. **API:** Render, FastAPI Docker service in Singapore.
3. **Database:** Neon PostgreSQL, production branch in AWS ap-southeast-1.
4. **Browser/API connectivity:** Vercel same-origin `/api/*` proxy to the Render API. This keeps browser requests on the website origin and avoids depending on third-party cookies.
5. **Media:** Uploads remain restricted until private persistent object storage and malware scanning are ready.

No paid custom domain or paid hosting upgrade is authorized by this plan. Free-tier availability, sleep/cold-start behavior, quotas, retention and backup limits must be checked in provider dashboards.

## Current connection configuration

Vercel production environment contains:

- `NEXT_PUBLIC_SITE_URL=https://r-alpha-global-website.vercel.app`
- `NEXT_PUBLIC_API_PROXY_ENABLED=true`
- `API_PROXY_TARGET=https://r-alpha-api.onrender.com`

Keep `API_PROXY_TARGET` server-side only. Do not use a `NEXT_PUBLIC_*` prefix for this value. Keep `NEXT_PUBLIC_API_BASE_URL` unset while using the same-origin proxy.

The Render API has environment-variable names configured for `APP_ENV`, `DATABASE_URL`, `JWT_SECRET_KEY`, `MFA_ENCRYPTION_KEY`, `ALLOWED_ORIGINS`, `SESSION_COOKIE_SECURE` and `SESSION_COOKIE_SAMESITE`. The actual secret values are not displayed or recorded here. Verify the exact allowed origin and cookie settings through the protected Render dashboard.

## Remaining launch gates

- Verify public `/health` and database-backed `/ready`; set Render's health check to `/ready`.
- Bootstrap the first admin through a protected one-off shell using a unique password; enroll MFA immediately.
- Verify same-origin login, logout, CSRF, cookie, session expiry/revocation and role restrictions.
- Verify a controlled contact form submission and inbox access. SMTP credentials are optional; without them, inquiries can be stored but no email notification is sent.
- Keep media uploads disabled until private persistent object storage, malware scanning/quarantine and lifecycle controls are in place.
- Configure backup retention, off-site copy, alerting and a successful isolated restore drill.
- Configure uptime/error/security monitoring and incident response.
- Complete manual visual, accessibility, performance, privacy/legal and independent security reviews.

## Cost and safety

A free preview can have cold starts, quotas, sleeping services, limited backups and no uptime guarantee. Do not enter payment details or upgrade to a paid plan without the owner's explicit approval. Do not treat free-tier database retention as permanent backup coverage.
