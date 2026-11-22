# R-Alpha Website API

FastAPI service foundation.

## Local development

1. Create and activate a Python virtual environment.
2. Install: `pip install -r requirements.txt`
3. Copy `.env.example` to `.env` and replace local credentials.
4. Run from this directory: `uvicorn app.main:app --reload --port 8000`
5. Health check: `GET http://localhost:8000/health`

The API currently exposes a health endpoint only. Authentication, database migrations, contact persistence and CMS routes are not implemented yet.
