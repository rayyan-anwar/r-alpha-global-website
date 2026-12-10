# R-Alpha Website — Master Pending Work & Release Gate

Last checked: 10 December 2026.

## Latest verified release

- Public website: https://r-alpha-global-website.vercel.app
- Latest frontend production commit: `e581d7c1deda64940e53b6dadb2333840d2b4996`.
- Vercel deployment `dpl_5CBUej4wrLGex9M5ikPNCbDP6eZY`: READY, production target.
- GitHub Actions run `48600803693`: all six jobs passed (backend/migrations, frontend lint/typecheck/build, Chromium desktop/mobile, Firefox desktop, WebKit desktop).
- PR #35 is merged; exact Unicode `♾️` intro and click-to-enter experience are in production.
- Render API: https://r-alpha-api.onrender.com, service `srv-dca42tjrjlhs738o9lv0`.
- Neon production branch `br-round-silence-bizw74f0`; migration head `0010_content_scheduling`; CMS/auth/contact/media tables exist.
- Vercel same-origin `/api/*` proxy is configured to the Render API.
- Render production environment-variable names are configured. Secret values were not accessed or disclosed.

## Completed in code / CI

- [x] Production frontend deployment READY.
- [x] All six latest CI jobs passed.
- [x] Root API liveness route added so provider probes receive a 200 response.
- [x] Database-backed `/ready` and process-only `/health` endpoints.
- [x] Production media uploads fail closed until private persistent storage and malware scanning are in place.
- [x] Media admin UI communicates that production uploads are disabled until storage safeguards are met.
- [x] Exact Unicode infinity symbol and click-to-enter intro retained.
- [x] Backend API, CMS schema and same-origin proxy provisioned.

## Owner/provider actions still required

These cannot be safely fabricated or completed through repository code:

1. Create the first administrator in the production database using Render's protected shell and `backend/scripts/bootstrap_admin.py`. Use a unique owner-controlled email/password. Immediately enroll TOTP MFA and save recovery codes offline. There is no default account.
2. Confirm production `ALLOWED_ORIGINS`, JWT and MFA keys, secure cookie values in Render's protected settings. Only variable names were audited; secret values were intentionally not read.
3. Configure Render health check path to `/ready` in service settings. The API now also answers `/` with liveness, but the provider health-check setting itself remains blank.
4. Configure SMTP only if email alerts are required. Contact messages are saved first; SMTP is currently not configured.
5. Provision private persistent object storage, malware scanning/quarantine, retention and access logs before enabling `NEXT_PUBLIC_MEDIA_UPLOADS_ENABLED=true`. The production API independently blocks local-disk uploads until this is done.
6. Configure automated database backups, off-site retention, alerting and complete a restore drill. No destination/credentials were supplied.
7. Configure uptime/error/security monitoring and incident response; complete trusted-proxy review.
8. Complete manual visual review on the owner's physical devices, screen-reader/keyboard review, privacy/legal review and independent security assessment.

## Verification still needed

- [ ] Live API `/`, `/health`, `/ready` HTTP responses from an external browser/HTTP client.
- [ ] End-to-end Vercel proxy login, CSRF, logout, MFA, session expiry/revocation and role checks after first admin bootstrap.
- [ ] Real contact submission and authorized admin inbox status update.
- [ ] Verify actual Render environment values and cookie behavior without exposing secrets.
- [ ] Backups, restore evidence, uptime monitoring and security alerts.
- [ ] Physical-device visual and assistive-technology QA.
- [ ] Formal privacy, terms and jurisdiction-specific legal review.

## Integrations and scope

- GitHub: source control and CI.
- Vercel: Next.js production hosting and same-origin API proxy.
- Render: FastAPI backend.
- Neon: PostgreSQL database.
- Figma/Canva: optional design and marketing work, not a substitute for production code acceptance.
- Adalo/Carryo: not parallel hosts for this Next.js codebase.
- Shopify: deferred unless explicitly requested.
- Supabase project belongs to CampusPulse; do not attach it to this website.

## Release decision

The public frontend is deployed and CI-green. The website/CMS must not be described as fully launch-approved until owner/provider actions and live acceptance/security gates above are completed. No paid upgrades, domain purchases or external service purchases are authorized by this plan.
