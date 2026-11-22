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

## Production readiness
The contact endpoint still needs rate limiting, spam controls, abuse monitoring, retention rules and operational alerts. Admin authentication and role-protected management APIs are not implemented. Never use the local fallback password in production.
