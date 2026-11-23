# R-Alpha Website API

FastAPI backend foundation with PostgreSQL, SQLAlchemy and Alembic.

## Local development
1. Create and activate a Python virtual environment.
2. Install: `pip install -r requirements-dev.txt`
3. Copy `.env.example` to `.env` and set a unique local database password.
4. Start PostgreSQL: `docker compose up -d db`
5. Run migrations: `alembic upgrade head`
6. Start API: `uvicorn app.main:app --reload --port 8000`

## Authentication and security
- `POST /api/auth/login`: password plus optional TOTP/recovery code when MFA is enabled.
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET /api/auth/sessions`, `POST /api/auth/sessions/revoke-others`
- `POST /api/auth/mfa/setup`, `POST /api/auth/mfa/enable`, `POST /api/auth/mfa/disable`
- MFA secrets are Fernet-encrypted at rest; recovery codes are high-entropy, one-time values stored as hashes.
- TOTP counters are tracked to reject replayed codes.
- Login attempts are atomically limited in PostgreSQL to five per 15-minute window per client-IP and normalized-account key.
- Set `MFA_ENCRYPTION_KEY` to a unique Fernet key for every deployed environment. The development fallback is public and must never be used in production.

## Other API routes
- `GET /health`
- `GET /api/ventures`
- `GET /api/pages/{slug}` published page only
- `POST /api/contact`
- `GET /api/admin/workspace`
- `GET/POST /api/admin/ventures`, `PATCH /api/admin/ventures/{id}`
- `GET/POST /api/admin/pages`, `GET/PATCH /api/admin/pages/{id}`, `POST /api/admin/pages/{id}/publish`, `POST /api/admin/pages/{id}/archive`, `GET /api/admin/pages/{id}/revisions`, `POST /api/admin/pages/{id}/revisions/{revision_id}/restore`
- `GET/POST /api/admin/pages/{id}/sections`, `PATCH /api/admin/pages/{id}/sections/{section_id}`, `PUT /api/admin/pages/{id}/sections/reorder`, `DELETE /api/admin/pages/{id}/sections/{section_id}`
- `GET /api/admin/audit-logs`
- `GET /api/admin/contact-inquiries`, `PATCH /api/admin/contact-inquiries/{id}/status`
- `GET /api/admin/users`, `PATCH /api/admin/users/{id}/access`, `PATCH /api/admin/users/{id}/role`
- `GET/POST /api/admin/content`, `PATCH /api/admin/content/{id}`, `POST /api/admin/content/{id}/publish`, `POST /api/admin/content/{id}/archive`
- `GET /api/content`, `GET /api/content/{slug}` (published entries only)

## Bootstrap first administrator
After migration, run from backend/ with environment variables set outside source control:
`BOOTSTRAP_ADMIN_EMAIL=admin@example.com BOOTSTRAP_ADMIN_NAME='Site Admin' BOOTSTRAP_ADMIN_PASSWORD='use-a-unique-password-of-16-or-more-characters' python -m scripts.bootstrap_admin`
Use unique values. The script will not overwrite an existing account.

## Production readiness
Set `APP_ENV=production`, a unique random `JWT_SECRET_KEY` (at least 32 characters), a unique Fernet-compatible `MFA_ENCRYPTION_KEY`, and exact trusted `ALLOWED_ORIGINS`. Production config rejects the default JWT secret, default MFA key and wildcard CORS. The browser admin frontend uses HttpOnly cookie sessions with signed CSRF protection; bearer-token authentication remains available to API clients where explicitly supplied. Deployment-level cookie/CSRF verification, trusted-proxy configuration, monitoring, backup restoration and independent security review remain production gates. PostgreSQL login throttling is not a distributed Redis limiter.
