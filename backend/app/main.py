from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.db.session import get_db
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.middleware import RequestObservabilityMiddleware, SecurityHeadersMiddleware, TrustedOriginMiddleware
from app.api.routes.auth import router as auth_router
from app.api.routes.admin import router as admin_router
from app.api.routes.admin_pages import router as admin_pages_router
from app.api.routes.admin_ventures import router as admin_ventures_router
from app.api.routes.admin_sections import router as admin_sections_router
from app.api.routes.contact import router as contact_router
from app.api.routes.ventures import router as ventures_router
from app.api.routes.public_pages import router as public_pages_router
from app.api.routes.admin_audit import router as admin_audit_router
from app.api.routes.admin_contacts import router as admin_contacts_router
from app.api.routes.admin_users import router as admin_users_router
from app.api.routes.admin_content import router as admin_content_router
from app.api.routes.admin_media import router as admin_media_router
from app.api.routes.public_content import router as public_content_router
from app.api.routes.public_search import router as public_search_router

app = FastAPI(title="R-Alpha Website API", version="0.5.0")
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(RequestObservabilityMiddleware)
app.add_middleware(TrustedOriginMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-CSRF-Token"],
)
app.include_router(auth_router, prefix="/api")
app.include_router(admin_router, prefix="/api")
app.include_router(admin_pages_router, prefix="/api")
app.include_router(admin_ventures_router, prefix="/api")
app.include_router(admin_sections_router, prefix="/api")
app.include_router(contact_router, prefix="/api")
app.include_router(ventures_router, prefix="/api")
app.include_router(public_pages_router, prefix="/api")
app.include_router(admin_audit_router, prefix="/api")
app.include_router(admin_contacts_router, prefix="/api")
app.include_router(admin_users_router, prefix="/api")
app.include_router(admin_content_router, prefix="/api")
app.include_router(admin_media_router, prefix="/api")
app.include_router(public_content_router, prefix="/api")
app.include_router(public_search_router, prefix="/api")


@app.get("/", tags=["system"])
def root() -> dict[str, str]:
    """Simple liveness response for provider probes and service discovery."""
    return {"status": "ok", "service": "r-alpha-website-api", "health": "/health", "readiness": "/ready"}


@app.get("/ready", tags=["system"])
def readiness(db: Session = Depends(get_db)) -> dict[str, str]:
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Database unavailable")
    return {"status": "ready", "service": "r-alpha-website-api"}


@app.get("/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok", "service": "r-alpha-website-api", "version": "0.5.0"}
