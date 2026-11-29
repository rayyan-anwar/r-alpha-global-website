# Deployment-at-home runbook

This runbook is prepared for the owner to review before any backend/database resources are provisioned. The frontend is already deployed on the free Vercel subdomain. Do not click Apply/Create or enter payment details until the owner reviews the provider, limits and resources.

## Current verified state

- Frontend: Vercel production deployment exists at https://r-alpha-global-website.vercel.app.
- Frontend 3D experience and mobile layout updates are in the deployed main branch.
- FastAPI backend source and Dockerfile are in `backend/`.
- PostgreSQL migrations are in `backend/migrations/`.
- The API container now honours the hosting platform's `PORT`.
- Backend/database hosting has not been provisioned.
- No administrator account has been created in a live database.
- Contact form now stores inquiries and can optionally send an SMTP notification. SMTP credentials are not configured.
- Media uploads must remain disabled until durable private storage is selected.

## Frontend-to-backend connection

The frontend supports a same-origin proxy so browser session cookies do not depend on third-party-cookie behavior.

Set these Vercel environment variables only after the backend has a stable HTTPS URL:

- `API_PROXY_TARGET`: backend origin only, e.g. `https://your-api-host.example`. Do not include `/api` or a trailing path.
- `NEXT_PUBLIC_API_PROXY_ENABLED=true`: enables browser requests to use same-origin `/api/*`.
- Leave `NEXT_PUBLIC_API_BASE_URL` unset when using this proxy.

The Next.js server rewrites `/api/:path*` to `API_PROXY_TARGET/api/:path*`. The browser continues to communicate with the Vercel site origin. Backend `ALLOWED_ORIGINS` must include exactly `https://r-alpha-global-website.vercel.app`.

## Backend environment variables

Configure these in the API host's secret/environment settings, never in Git:

| Variable | Required value |
|---|---|
| `APP_ENV` | `production` |
| `DATABASE_URL` | PostgreSQL URL using the psycopg SQLAlchemy driver |
| `JWT_SECRET_KEY` | Unique random secret, at least 32 characters |
| `MFA_ENCRYPTION_KEY` | Unique Fernet key |
| `ALLOWED_ORIGINS` | JSON list containing the exact Vercel origin |
| `SESSION_COOKIE_SECURE` | `true` |
| `SESSION_COOKIE_SAMESITE` | `lax` |
| `SMTP_HOST` | Optional SMTP host |
| `SMTP_PORT` | Optional SMTP port, commonly 587 or 465 |
| `SMTP_USERNAME` / `SMTP_PASSWORD` | Optional SMTP credentials |
| `SMTP_FROM_EMAIL` | Optional verified sender |
| `CONTACT_NOTIFICATION_EMAIL` | Optional recipient for new inquiry notifications |
| `SMTP_STARTTLS` | `true` for STARTTLS on non-465 SMTP ports |

Generate secrets locally in a trusted terminal. Never paste them into chat or commit them. Example commands:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
```

The second command requires the backend's `cryptography` dependency. Keep the MFA key recovery copy in a separate secure password manager; losing it makes stored MFA seeds unreadable.

## Database and API bring-up

1. Choose a PostgreSQL provider only after checking the current free-tier expiry, storage, connection, suspension and backup limits.
2. Provision the database and a least-privilege application user.
3. Set `DATABASE_URL` in the API host.
4. Run `alembic upgrade head` once against the intended database using the deployed code.
5. Start the container with the host-provided port; health checks are `/health` and database readiness is `/ready`.
6. Set API host health check to `/ready` when the platform supports it.
7. Verify API responses before connecting the frontend proxy.

Do not treat a free database with short retention or expiry as a permanent production database. If no durable free option meets the needs, keep the API in staging until a budget is approved.

## Administrator bootstrap

After migrations, run the existing `backend/scripts/bootstrap_admin.py` once using a unique email and password supplied through the host's protected environment/one-off shell. Do not put credentials in GitHub Actions logs. Sign in, enroll MFA immediately, store recovery codes securely, and verify session revocation.

## Contact form

The contact endpoint commits the inquiry to PostgreSQL first. If SMTP is configured, it then sends a notification. If SMTP is missing or unavailable, the inquiry remains safely stored in the admin inbox and the public form reports that email notification is unavailable. No SMTP credential is currently configured.

## Launch blockers that remain

- Provider free-tier terms and resource expiry must be reviewed.
- Production database and backend are not deployed.
- Vercel proxy environment variables are not configured.
- Administrator bootstrap and MFA enrollment are not complete.
- SMTP sender/recipient and credentials are not configured.
- Backups require a separate off-site destination and a successful restore drill.
- Media uploads remain disabled until persistent private object storage is ready.
- Final browser, auth, contact, security and performance acceptance tests must pass.

No paid service, domain purchase, or infrastructure deployment is authorized by this preparation document.
