# R-Alpha Website API

FastAPI backend foundation with PostgreSQL, SQLAlchemy and Alembic.

## Local development
1. Create and activate a Python virtual environment.
2. Install: `pip install -r requirements-dev.txt`
3. Copy `.env.example` to `.env` and set a unique local database password.
4. Start PostgreSQL: `docker compose up -d db`
5. Run migrations: `alembic upgrade head` (includes page revisions and editorial content tables)
6. Start API: `uvicorn app.main:app --reload --port 8000`

## API routes
- `GET /health`
- `GET /api/ventures`
- `GET /api/pages/{slug}` published page only
- `POST /api/contact`
- `POST /api/auth/login`
- `GET /api/auth/me`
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
Set `APP_ENV=production`, a unique random `JWT_SECRET_KEY` (at least 32 characters), and exact trusted `ALLOWED_ORIGINS`. Production config rejects the default JWT secret and wildcard CORS. The API still needs distributed rate limiting, spam protection, MFA enrollment/verification, password reset, session revocation, backups, monitoring and security review before public deployment. The admin frontend has an in-memory bearer-token session and API-backed user directory, contact inbox and audit viewer. The token is cleared on refresh; MFA, HttpOnly cookie sessions, session revocation, password reset and complete frontend route protection are not implemented.
