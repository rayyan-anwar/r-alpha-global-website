# Deployment readiness

## Current deployment snapshot — 30 December 2026

- Frontend: https://r-alpha-global-website.vercel.app
- Latest main commit: `f559d9e893a88a093c5a2b5741e60f3d2e2071f2`
- Vercel production deployment: `dpl_9Peah4PfpEma4EUnGaScsguP7Xz2` — **READY**
- API: https://r-alpha-api.onrender.com
- Render service: `srv-dca42tjrjlhs738o9lv0`
- Latest Render deployment: `dep-dcq6kq3l550s73ant6qg` — **LIVE**, same main commit
- Neon production branch: `br-round-silence-bizw74f0`; migration version `0012_seed_cace_venture`
- Vercel same-origin API proxy is enabled and uses server-only `API_PROXY_TARGET`.
- Render auto-deploy remains disabled. The provider health-check path is blank and should be set to `/ready`.
- GitHub reports the `main` branch is not protected and no repository rulesets are configured.

This is a live deployment, not a completed production security or operational sign-off.

## Latest rollout evidence

The 30 December Render deployment installed the updated backend dependency set and reached **LIVE**. Render logs recorded HTTP 200 responses for `/api/content` and `/api/ventures`. No application error-level logs were found in the rollout window. A read-only Neon query confirmed migration version `0012_seed_cace_venture` after rollout.

The hourly health-monitor incident #111 was closed after two consecutive successful scheduled checks (#67 and #68). Keep the monitor enabled; configure the provider health-check path to `/ready` and continue watching for recurrence.

## Production data checkpoint

- Nine venture rows.
- Zero user/admin accounts.
- Zero CMS pages.
- Zero editorial entries.
- All nine `website_url` values are blank.

The public website has static corporate and venture content. The CMS is not initialized with an administrator or published database-backed pages/editorial records.

## Implemented security foundations

- Argon2 password hashing and short-lived signed admin session tokens.
- Browser admin authentication uses an HttpOnly `ralpha_admin_session` cookie.
- Signed CSRF token checks for unsafe cookie-authenticated requests.
- TOTP MFA enrollment and verification, encrypted authenticator secrets, hashed one-time recovery codes and replay prevention.
- Atomic PostgreSQL login throttling.
- Database-backed administrator sessions, expiry checks, revocation and audit events.
- Exact-origin CORS configuration, security response headers, request correlation IDs and database-backed readiness checks.
- Production media uploads fail closed while secure storage and malware scanning are unavailable.

## Required live verification

1. Set Render health-check path to `/ready`; verify direct `/health` and database-backed `/ready` from an approved external probe.
2. Bootstrap the first Super Admin through the protected Render shell; enroll MFA and store recovery codes offline.
3. Verify login cookie Secure, HttpOnly, SameSite and Path attributes.
4. Verify CSRF issuance/rotation and rejection of missing or invalid headers.
5. Verify exact Origin behavior, logout cookie deletion, session expiry/revocation, MFA recovery and role boundaries through the Vercel same-origin proxy.
6. Verify contact submission and inbox visibility after admin bootstrap.
7. Add approved venture URLs and reviewed CMS content only after the administrator is operational.

## Backups and operations

The scheduled database backup workflow currently fails closed because these repository secrets are missing:

- `BACKUP_DATABASE_URL`
- `BACKUP_AWS_REGION`
- `BACKUP_S3_BUCKET`
- `BACKUP_AWS_ACCESS_KEY_ID`
- `BACKUP_AWS_SECRET_ACCESS_KEY`

Configure an off-site destination, run an encrypted backup, validate it, alert on missed runs and complete an isolated restore drill. A scheduled workflow alone is not proof of a successful backup.

## Contact and media

SMTP delivery is not confirmed configured; do not claim email notifications are operational. Keep production uploads disabled until private persistent object storage, malware scanning/quarantine, retention and access logging are configured. Review abuse/rate limiting for public contact submissions.

## Release rule

A passing CI run and READY Vercel/Render deployments prove that the tested code built and deployed. They do not prove admin bootstrap, backup recovery, security, privacy, accessibility or production readiness. Record the exact commit, environment, operator, evidence, unresolved findings and rollback plan before sign-off.
