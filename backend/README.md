# R-Alpha Website API

FastAPI backend foundation with PostgreSQL, SQLAlchemy and Alembic.

## Local development
1. Create and activate a Python virtual environment.
2. Install: `pip install -r requirements-dev.txt`
3. Copy `.env.example` to `.env` and set a unique local database password.
4. Start PostgreSQL: `docker compose up -d db`
5. Run migrations: `alembic upgrade head`
6. Start API: `uvicorn app.main:app --reload --port 8000`

## API
- `GET /health` service health
- `GET /api/ventures` public venture directory
- `POST /api/contact` validated contact inquiry persistence
- `POST /api/auth/login` email/password authentication and short-lived JWT
- `GET /api/auth/me` current authenticated account
- `GET /api/admin/workspace` role-checked admin access
- `GET/POST /api/admin/ventures` venture directory management
- `PATCH /api/admin/ventures/{id}` venture updates
- `GET/POST /api/admin/pages` page drafts
- `PATCH /api/admin/pages/{id}` page updates
- `POST /api/admin/pages/{id}/publish` restricted page publishing
- `GET/POST /api/admin/pages/{id}/sections` page section management
- `PATCH /api/admin/pages/{id}/sections/{section_id}` section editing

## Initial administrator
After the database migration, create the first administrator from the backend directory using environment variables (never commit these values):

`BOOTSTRAP_ADMIN_EMAIL=admin@example.com BOOTSTRAP_ADMIN_NAME='Site Admin' BOOTSTRAP_ADMIN_PASSWORD='use-a-unique-password-of-16-or-more-characters' python -m scripts.bootstrap_admin`

Change the sample values before running. The script refuses to overwrite an existing account. Configure a real random `JWT_SECRET_KEY` before any deployment. Accounts marked as MFA-enabled are denied token issuance until a verified second-factor flow is implemented.

## Production readiness
The contact endpoint still needs rate limiting, spam controls, abuse monitoring, retention rules and operational alerts. Admin authentication and role-protected management APIs are not implemented. Never use the local fallback password in production.
